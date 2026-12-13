const { createApp } = Vue;

createApp({
    data() {
        return {
            sitename: "After School Classes",
            serverUrl: "",
            lessons: [],
            teachers: [],
            cart: [],
            displayCart: false,
            loading: true,
            submitting: false,
            orderMessage: "",
            serverMessage: "",
            searchText: "",
            searchIds: null,          // null = show everything
            selectedTeacher: "",
            teacherIds: null,         // null = show everything
            sortAttribute: "subject",
            sortOrder: "asc",
            order: { name: "", phone: "" }
        };
    },
    }).mount("#app");
