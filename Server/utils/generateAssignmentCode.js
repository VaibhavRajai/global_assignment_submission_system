// Assignment ke liye random 6-digit join code generate karne wala helper
const generateAssignmentCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = generateAssignmentCode;
