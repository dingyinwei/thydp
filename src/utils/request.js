import axios from "axios";
import {
  ElNotification,
  ElMessageBox,
  ElMessage,
  ElLoading,
} from "element-plus";
import { getToken } from "@/utils/auth";
import errorCode from "@/utils/errorCode";
import { tansParams, blobValidate } from "@/utils/ruoyi";
import cache from "@/plugins/cache";
import { saveAs } from "file-saver";
// import useUserStore from "@/store/modules/user";
import { SM4Util } from "./sm4";

const sm4 = new SM4Util(); //加解密方法

let downloadLoadingInstance;
// 是否显示重新登录
export let isRelogin = { show: false };

axios.defaults.headers["Content-Type"] = "application/json;charset=utf-8";

// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: import.meta.env.VITE_APP_BASE_API,
  // 超时
  timeout: 60000,
});

// 内存中维护请求队列
const pendingRequests = new Map();
// 生成标准化请求标识
const generateRequestKey = (config) => {
  const { method, url, data, params } = config;
  const sortedParams = params
    ? Object.keys(params)
        .sort()
        .reduce((obj, key) => {
          obj[key] = params[key];
          return obj;
        }, {})
    : {};
  const requestData = data
    ? typeof data === "object"
      ? JSON.stringify(data, Object.keys(data).sort())
      : data
    : "";
  return `${method}-${url}-${JSON.stringify(sortedParams)}-${requestData}`;
};

// request拦截器
service.interceptors.request.use(
  (config) => {
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false;
    // 是否需要防止数据重复提交
    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false;

    if (getToken() && !isToken) {
      config.headers["Authorization"] = "Bearer " + getToken();
    }

    // 标准化GET请求参数
    if (config.method === "get" && config.params) {
      const sortedParams = Object.keys(config.params)
        .sort()
        .reduce((obj, key) => {
          obj[key] = config.params[key];
          return obj;
        }, {});
      let url = config.url + "?" + tansParams(sortedParams);
      url = url.endsWith("?") ? url.slice(0, -1) : url;
      config.params = {};
      config.url = url;
    }

    // 防重复提交逻辑
    if (
      !isRepeatSubmit &&
      (config.method === "post" || config.method === "put")
    ) {
      const requestKey = generateRequestKey(config);
      const now = Date.now();

      if (pendingRequests.has(requestKey)) {
        const { time } = pendingRequests.get(requestKey);
        if (now - time < 1000) {
          const message = "数据正在处理，请勿重复提交";
          console.warn(`[${config.url}]: ${message}`);
          return Promise.reject(new Error(message));
        }
      }

      pendingRequests.set(requestKey, { time: now });
      config.requestKey = requestKey; // 注入唯一标识
    }

    // 加密处理（如需启用请取消注释）
    // if (config.data) {
    //   config.data = sm4.encryptCustom_CBC(
    //     JSON.stringify(config.data),
    //     "asdfghjklzxcvbnm",
    //     "mnbvcxzewqytruio"
    //   );
    // }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (res) => {
    // 清理请求标记
    const { config } = res;
    if (config?.requestKey) {
      pendingRequests.delete(config.requestKey);
    }
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = errorCode[code] || res.data.msg || errorCode["default"];

    // 二进制数据则直接返回
    if (
      res.request.responseType === "blob" ||
      res.request.responseType === "arraybuffer" ||
      res.request.responseType === "doc;charset=utf-8" ||
      res.request.responseType === "blob;charset=UTF-8"
    ) {
      return res.data;
    } else {
      // 如果不是，解码
      if (typeof res.data === "string" && res.data !== null) {
        if (res.data) {
          // const index = sm4
          //   .decryptCustom_CBC(res.data, "asdfghjklzxcvbnm", "mnbvcxzewqytruio")
          //   .lastIndexOf("}");
          // const result =
          //   sm4
          //     .decryptCustom_CBC(
          //       res.data,
          //       "asdfghjklzxcvbnm",
          //       "mnbvcxzewqytruio"
          //     )
          //     .substring(0, index) + "}";
          res.data = JSON.parse(result);
          console.log(res.data);
        }
      }
    }

    if (code === 401) {
      if (!isRelogin.show) {
        isRelogin.show = true;
        ElMessageBox.confirm(
          "登录状态已过期，您可以继续留在该页面，或者重新登录",
          "系统提示",
          {
            confirmButtonText: "重新登录",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(() => {
            isRelogin.show = false;
            // useUserStore()
            //   .logOut()
            //   .then(() => {
            //     location.href = "/haikouPc/login";
            //   });
          })
          .catch(() => {
            isRelogin.show = false;
          });
      }
      return Promise.reject("无效的会话，或者会话已过期，请重新登录。");
    } else if (code === 500) {
      ElMessage({ message: msg, type: "error" });
      return Promise.reject(new Error(msg));
    } else if (code === 601) {
      ElMessage({ message: msg, type: "warning" });
      return Promise.reject(new Error(msg));
    } else if (code !== 200) {
      ElNotification.error({ title: msg });
      return Promise.reject("error");
    } else {
      return Promise.resolve(res.data);
    }
  },
  (error) => {
    // 清理请求标记
    if (error.config?.requestKey) {
      pendingRequests.delete(error.config.requestKey);
    }
    let { message } = error;
    if (message == "Network Error") {
      message = "后端接口连接异常";
    } else if (message.includes("timeout")) {
      message = "系统接口请求超时";
    } else if (message.includes("Request failed with status code")) {
      message = "系统接口" + message.substr(message.length - 3) + "异常";
    }
    ElMessage({ message: message, type: "error", duration: 5 * 1000 });
    return Promise.reject(error);
  }
);

// 通用下载方法
export function download(url, params, filename, config) {
  downloadLoadingInstance = ElLoading.service({
    text: "正在下载数据，请稍候",
    background: "rgba(0, 0, 0, 0.7)",
  });
  console.log(params, 209);
  return service
    .post(url, params, {
      headers: { "Content-Type": "application/json;charset=UTF-8" },
      responseType: "blob",
      ...config,
    })
    .then(async (data) => {
      const isBlob = blobValidate(data);
      if (isBlob) {
        const blob = new Blob([data]);
        saveAs(blob, filename);
      } else {
        const resText = await data.text();
        const rspObj = JSON.parse(resText);
        const errMsg =
          errorCode[rspObj.code] || rspObj.msg || errorCode["default"];
        ElMessage.error(errMsg);
      }
      downloadLoadingInstance.close();
    })
    .catch((r) => {
      console.error(r);
      ElMessage.error("下载文件出现错误，请联系管理员！");
      downloadLoadingInstance.close();
    });
}

export default service;
