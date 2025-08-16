import { defineStore } from "pinia";
const useCommonStore = defineStore("commonStore", {
  state: () => ({
    tableHeardStyle: {
      background: "#d8ddfc",
    },
    tableItem: "",
  }),
});

export default useCommonStore;
