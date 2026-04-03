var express = require("express");
var router = express.Router();
let { checkLogin } = require('../utils/authHandler');
let messageController = require('../controllers/messages');
let { uploadImage } = require('../utils/upload');

// Lấy danh sách tin nhắn cuối cùng (inbox list) => GET /
router.get("/", checkLogin, async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let conversations = await messageController.GetInboxList(currentUserId);
        res.send(conversations);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// Lấy lịch sử chat với 1 user cụ thể => GET /:userID
router.get("/:userID", checkLogin, async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let otherUserId = req.params.userID;
        
        let messages = await messageController.GetMessagesBetweenUsers(currentUserId, otherUserId);
        res.send(messages);
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// Gửi tin nhắn mới => POST /
router.post("/", checkLogin, uploadImage.single('file'), async function (req, res, next) {
    try {
        let currentUserId = req.user._id;
        let toUserId = req.body.to;
        
        if (!toUserId) {
            return res.status(400).send({ message: "Vui lòng truyền userID người nhận (to)" });
        }

        let type = 'text';
        let text = req.body.text; // Nội dung gửi nếu là text
        
        // Nếu req.file tồn tại thì coi đây là upload file
        if (req.file) {
            type = 'file';
            // Lưu path của file vào text
            text = req.file.path; 
        } else {
            // Nếu không có file mà cũng không có text thì báo lỗi
            if (!text) {
                return res.status(400).send({ message: "Vui lòng nhập nội dung (text) hoặc đính kèm file" });
            }
            if (req.body.type === 'file') {
                type = 'file'; // Đổi type nếu client cố tình truyền type file dưới dạng link text (nếu có)
            }
        }

        let newMsg = await messageController.SendMessage(currentUserId, toUserId, type, text);
        res.send(newMsg);

    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

module.exports = router;
