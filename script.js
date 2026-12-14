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
            order: { name: "", phone: "", yeargroup: "year 7" },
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
    },

    // the lessons that are in the cart (each one only once)
    cartLessons() {
        let list = [];
        for (let i = 0; i < this.lessons.length; i++) {
            if (this.countInCart(this.lessons[i]._id) > 0) {
                list.push(this.lessons[i]);
            }
        }
        return list;
    },

    // total price of everything in the cart
    cartTotal() {
        let total = 0;
        for (let i = 0; i < this.cartLessons.length; i++) {
            let lesson = this.cartLessons[i];
            total = total + lesson.price * this.countInCart(lesson._id);
        }
        return total;
    },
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

    // remove one space: take one _id out of the cart and give the space back
    removeFromCart(lesson) {
        let index = this.cart.indexOf(lesson._id);
        if (index !== -1) {
            this.cart.splice(index, 1);
            lesson.spaces++;
        }
        // go back to the lessons page when the cart is empty
        if (this.cart.length === 0) {
            this.displayCart = false;
        }
    },

    // how many times this lesson's _id is in the cart
    countInCart(id) {
        let count = 0;
        for (let i = 0; i < this.cart.length; i++) {
            if (this.cart[i] === id) {
                count++;
            }
        }
        return count;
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