import { useState, useEffect } from "react";

function getSavedValue(key, initialValue) {
    let savedValue = null;
    try {
        // JSON.parse(null) is null, so a missing key is handled here too
        savedValue = JSON.parse(localStorage.getItem(key));
    } catch (error) {
        // invalid JSON in storage, or localStorage not available
        console.warn(`useLocalStorage : could not read "${key}" from localStorage`, error);
    }

    const getInitialValue = () => {
        /* in useState initial value can be a function also, see 1_use-state/Demo1_UseState.jsx - line 12 */
        return (typeof initialValue === 'function') ? initialValue() : initialValue;
    }

    // ?? (not ||) so that saved values like '' and 0 are kept
    return savedValue ?? getInitialValue();
}

export default function useLocalStorage(key, initialValue) {
    // lazy initializer : localStorage is read only once, on the first render
    const [value, setValue] = useState(() => getSavedValue(key, initialValue));

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            // storage full, or localStorage not available (e.g. private mode)
            console.warn(`useLocalStorage : could not save "${key}" in localStorage`, error);
        }
    }, [key, value])

    return [value, setValue];
}
