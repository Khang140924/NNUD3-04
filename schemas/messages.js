let mongoose = require('mongoose');

let messageSchema = new mongoose.Schema(
    {
        from: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true
        },
        to: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true
        },
        messageContent: {
            type: {
                type: String,
                enum: ['text', 'file'],
                default: 'text'
            },
            text: {
                type: String, // Nếu là type file thì chứa URL hoặc path file, nếu là text thì chứa nội dung
                required: true
            }
        },
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('message', messageSchema);
