import { defineStore } from "pinia";
import { getRouters } from "@/api/menu";
const depositTableStore = defineStore("depositTable", {
  state: () => ({
    tableList: [],
    tableItem: "",
  }),
  actions: {
    getTableList() {
      this.tableList.length = 0;
      getRouters("2").then((res) => {
        res.data.map((item) => {
          if (item.name == "Deposit") {
            item.children.map((val) => {
              if (val.hidden) {
                this.tableList.push({
                  value: val.meta.title,
                  label: val.meta.title,
                });
              }
            });
          }
        });
      });
    },
  },
});
export default depositTableStore;
