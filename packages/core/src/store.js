"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.store = void 0;
const redux_1 = require("redux");
const initialState = {};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        default:
            return state;
    }
};
exports.store = (0, redux_1.createStore)(reducer);
