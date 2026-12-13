const { createApp } = Vue;

createApp({
    data() {
        return {
            sitename: "After Skool Club",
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
            order: { name: "", phone: "", email: "" , yeargroup: "year 7"},
        };
    },
    }).mount("#app");

    methods: {
    // switches between the lessons page and the cart page
    toggleCart() {
        if (this.displayCart) {
            this.displayCart = false;
        } else {
            this.displayCart = true;
        }
    }
}