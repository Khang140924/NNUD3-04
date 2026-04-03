let messageModel = require('../schemas/messages');

module.exports = {
    // Lấy tất cả tin nhắn giữa 2 user
    GetMessagesBetweenUsers: async (user1Id, user2Id) => {
        let messages = await messageModel.find({
            $or: [
                { from: user1Id, to: user2Id },
                { from: user2Id, to: user1Id }
            ],
            isDeleted: false
        })
        .populate('from', 'username fullName avatarUrl')
        .populate('to', 'username fullName avatarUrl')
        .sort({ createdAt: 1 }); // Xếp từ cũ đến mới để hiện thị đoạn hội thoại
        return messages;
    },

    // Gửi tin nhắn mới
    SendMessage: async (fromId, toId, type, text) => {
        let newMsg = new messageModel({
            from: fromId,
            to: toId,
            messageContent: {
                type: type,
                text: text
            }
        });
        await newMsg.save();
        await newMsg.populate('from', 'username fullName avatarUrl');
        await newMsg.populate('to', 'username fullName avatarUrl');
        return newMsg;
    },

    // Lấy tin nhắn cuối cùng với mỗi người liên hệ
    GetInboxList: async (currentUserId) => {
        // Lấy tất cả tin nhắn liên quan tới user hiện tại
        let allMessages = await messageModel.find({
            $or: [{ from: currentUserId }, { to: currentUserId }],
            isDeleted: false
        })
        .populate('from', 'username fullName avatarUrl')
        .populate('to', 'username fullName avatarUrl')
        .sort({ createdAt: -1 }); // Lấy mới nhất trước
        
        let conversations = [];
        let seenUsers = new Set();
        
        for (let msg of allMessages) {
            // Xác định người kia trong đoạn chat là ai
            let otherUserId = (msg.from._id.toString() === currentUserId.toString()) 
                                ? msg.to._id.toString() 
                                : msg.from._id.toString();
            
            if (!seenUsers.has(otherUserId)) {
                conversations.push(msg);
                seenUsers.add(otherUserId);
            }
        }
        
        return conversations;
    }
}
