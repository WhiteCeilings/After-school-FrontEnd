const { createApp } = Vue;

createApp({
    data() {
        return {
            sitename: "After Skool Club",
            serverUrl: "https://m00938887-after-skool.onrender.com",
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
            order: { name: "", phone: "", yeargroup: "year 7"},
        };
    },
        // runs once when the app starts
    created() {
        this.loadLessons();
    },

    computed: {
        // the lessons sorted by the chosen attribute and order
        sortedLessons() {
            let visible = this.lessons.slice(); // copy so the original list is not changed
            let attribute = this.sortAttribute;
            let order = this.sortOrder;

            visible.sort(function (a, b) {
                let result = 0;
                if (a[attribute] < b[attribute]) {
                    result = -1;
                } else if (a[attribute] > b[attribute]) {
                    result = 1;
                }
                // flip the result for descending order
                if (order === "desc") {
                    result = result * -1;
                }
                return result;
            });
            return visible;
        }
    },

    methods: {
        // GET /lessons - gets every lesson from my server
        async loadLessons() {
            try {
                let response = await fetch(this.serverUrl + "/lessons");
                this.lessons = await response.json();
            } catch (error) {
                this.serverMessage = "Could not load lessons. Please try again.";
            }
            this.loading = false;
        },
        // a lesson can be added if it has spaces left and we are not mid-checkout
        canAddToCart(lesson) {
            if (lesson.spaces > 0 && !this.submitting) {
                return true;
            } else {
                return false;
            }
        },

        // add one space: put the lesson's _id in the cart and take one space away
        addToCart(lesson) {
            if (this.canAddToCart(lesson)) {
                this.cart.push(lesson._id);
                lesson.spaces--;
                this.orderMessage = "";
            }
        },
    // switches between the lessons page and the cart page
    toggleCart() {
        if (this.displayCart) {
            this.displayCart = false;
        } else {
            this.displayCart = true;
        }
    }
}
}).mount("#app");