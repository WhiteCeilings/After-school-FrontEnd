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
            order: { name: "", phone: "", yeargroup: "Year 7" },
        };
    },
    // runs once when the app starts
    created() {
        this.loadLessons();
        this.loadTeachers();
    },

    computed: {
        // the lessons sorted by the chosen attribute and order
        sortedLessons() {
            // keep only the lessons that match the search and the teacher
            let visible = [];
            for (let i = 0; i < this.lessons.length; i++) {
                let lesson = this.lessons[i];

                let matchesSearch = true;
                if (this.searchIds !== null) {
                    matchesSearch = this.searchIds.includes(lesson._id);
                }

                let matchesTeacher = true;
                if (this.teacherIds !== null) {
                    matchesTeacher = this.teacherIds.includes(lesson._id);
                }

                if (matchesSearch && matchesTeacher) {
                    visible.push(lesson);
                }
            }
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

        // name must start with a letter, then only letters or spaces
        nameIsValid() {
            let pattern = /^[A-Za-z][A-Za-z ]*$/;
            return pattern.test(this.order.name);
        },

        // phone must be numbers (0-9) only
        phoneIsValid() {
            let pattern = /^[0-9]+$/;
            return pattern.test(this.order.phone);
        },

        // checkout is only allowed with something in the cart and a valid name and phone
        canCheckout() {
            if (this.cart.length > 0 && this.nameIsValid && this.phoneIsValid) {
                return true;
            } else {
                return false;
            }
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

        // GET /search - asks the server which lessons match, and keeps their ids
        async searchLessons() {
            if (this.searchText === "") {
                this.searchIds = null;
                return;
            }
            try {
                let response = await fetch(this.serverUrl + "/search?q=" + this.searchText);
                let results = await response.json();

                let ids = [];
                for (let i = 0; i < results.length; i++) {
                    ids.push(results[i]._id);
                }
                this.searchIds = ids;
            } catch (error) {
                console.log("Search failed");
            }
        },

        // GET /teachers - fills the teacher dropdown
        async loadTeachers() {
            try {
                let response = await fetch(this.serverUrl + "/teachers");
                this.teachers = await response.json();
            } catch (error) {
                console.log("Could not load teachers");
            }
        },

        // GET /teachers/:id/lessons - keeps the ids of the lessons that teacher teaches
        async loadTeacherLessons() {
            if (this.selectedTeacher === "") {
                this.teacherIds = null;
                return;
            }
            try {
                let response = await fetch(this.serverUrl + "/teachers/" + this.selectedTeacher + "/lessons");
                let results = await response.json();

                let ids = [];
                for (let i = 0; i < results.length; i++) {
                    ids.push(results[i]._id);
                }
                this.teacherIds = ids;
            } catch (error) {
                console.log("Could not load the teacher's lessons");
            }
        },

        // PUT /lessons/:id - saves the lesson's new number of spaces on the server
        updateLesson(lesson) {
            return fetch(this.serverUrl + "/lessons/" + lesson._id, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ spaces: lesson.spaces })
            });
        },

        // CHECKOUT: 1. POST the order, 2. PUT the new spaces for each lesson, 3. show a message
        async checkout() {
            this.submitting = true;
            this.orderMessage = "";
            this.serverMessage = "";

            // build the order to send
            let newOrder = {
                name: this.order.name,
                phone: this.order.phone,
                yeargroup: this.order.yeargroup,
                lessons: [],
                totalSpaces: this.cart.length
            };
            for (let i = 0; i < this.cartLessons.length; i++) {
                let lesson = this.cartLessons[i];
                newOrder.lessons.push({
                    lessonID: lesson._id,
                    spaces: this.countInCart(lesson._id)
                });
            }

            try {
                // 1. POST the order
                let response = await fetch(this.serverUrl + "/orders", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newOrder)
                });

                if (!response.ok) {
                    this.serverMessage = "Sorry, your order could not be submitted. Please try again.";
                    this.submitting = false;
                    return;
                }

                // 2. PUT the new number of spaces for every lesson in the cart
                for (let i = 0; i < this.cartLessons.length; i++) {
                    await this.updateLesson(this.cartLessons[i]);
                }

                // 3. show the confirmation and reset the cart and form
                this.orderMessage = "Thank you " + newOrder.name + "! Your order for " +
                    newOrder.totalSpaces + " lesson space(s) was submitted.";
                this.cart = [];
                this.order = { name: "", phone: "", yeargroup: "Year 7" };
                this.displayCart = false;
                this.loadLessons();
            } catch (error) {
                this.serverMessage = "Sorry, your order could not be submitted. Please try again.";
            }

            this.submitting = false;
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