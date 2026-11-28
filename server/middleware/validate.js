const validateRequiredFields = (fields) => {
    return (req, res, next) => {
        const missingFields = [];

        if (!req.body || typeof req.body !== "object") {
            return res.status(400).json({
                message: "Required fields are missing",
                fields
            });
        }

        fields.forEach((field) => {
            if (
                req.body[field] === undefined ||
                req.body[field] === null ||
                (typeof req.body[field] === "string" && req.body[field].trim() === "")
            ) {
                missingFields.push(field);
            }
        });

        if (missingFields.length > 0) {
            return res.status(400).json({
                message: "Required fields are missing",
                fields: missingFields
            });
        }

        next();
    };
};

module.exports = validateRequiredFields;
