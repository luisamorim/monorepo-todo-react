"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFetch = void 0;
const react_1 = require("react");
const useFetch = (url) => {
    const [data, setData] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    (0, react_1.useEffect)(() => {
        fetch(url)
            .then((response) => response.json())
            .then((data) => {
            setData(data);
            setLoading(false);
        });
    }, [url]);
    return { data, loading };
};
exports.useFetch = useFetch;
