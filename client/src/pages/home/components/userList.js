import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { createNewChat } from '../../../apiCalls/chat';
import { hideLoader, showLoader } from "../../../redux/loaderSlice";
import { setAllChats, setSelectedChat } from '../../../redux/usersSlice';
import moment from "moment";
import { useEffect } from "react";
import store from "../../../redux/store";

function UsersList({ searchKey, socket, onlineUser }) {
    const { allUsers, allChats, user: currentUser, selectedChat } = useSelector(state => state.userReducer);
    const dispatch = useDispatch();

    // Start a new chat with a user
    const startNewChat = async (userId) => {
        try {
            dispatch(showLoader());
            const response = await createNewChat([currentUser._id, userId]);
            dispatch(hideLoader());

            if (response.success) {
                toast.success(response.message);
                const newChat = response.data;
                dispatch(setAllChats([...allChats, newChat]));
                dispatch(setSelectedChat(newChat));
            }
        } catch (error) {
            toast.error("Failed to start chat");
            dispatch(hideLoader());
        }
    };

    // Open existing chat
    const openChat = (userId) => {
        const chat = allChats.find(chat =>
            chat.members.map(m => m._id).includes(currentUser._id) &&
            chat.members.map(m => m._id).includes(userId)
        );
        if (chat) dispatch(setSelectedChat(chat));
    };

    // Check if a chat is selected
    const IsSelectedChat = (user) => selectedChat?.members.map(m => m._id).includes(user._id);

    // Last message & timestamp
    const getLastMessage = (userId) => {
        const chat = allChats.find(chat => chat.members.map(m => m._id).includes(userId));
        if (!chat?.lastMessage) return "";
        return (chat.lastMessage.sender === currentUser._id ? "You: " : "") + chat.lastMessage.text.substring(0, 25);
    };
    const getLastMessageTimeStamp = (userId) => {
        const chat = allChats.find(chat => chat.members.map(m => m._id).includes(userId));
        return chat?.lastMessage ? moment(chat.lastMessage.createdAt).format('hh:mm A') : "";
    };

    // Format name
    const formatName = (user) => {
        const fname = user.firstname?.charAt(0).toUpperCase() + user.firstname?.slice(1).toLowerCase();
        const lname = user.lastname?.charAt(0).toUpperCase() + user.lastname?.slice(1).toLowerCase();
        return `${fname} ${lname}`;
    };

    // Listen for incoming messages via socket
    useEffect(() => {
        if (!socket) return;
        const handleMessageCount = (message) => {
            let allChats = store.getState().userReducer.allChats;
            const selectedChat = store.getState().userReducer.selectedChat;

            if (selectedChat?._id !== message.chatId) {
                allChats = allChats.map(chat =>
                    chat._id === message.chatId
                        ? { ...chat, unreadMessageCount: (chat?.unreadMessageCount || 0) + 1, lastMessage: message }
                        : chat
                );
            }

            const latestChat = allChats.find(chat => chat._id === message.chatId);
            const otherChats = allChats.filter(chat => chat._id !== message.chatId);
            allChats = [latestChat, ...otherChats];

            dispatch(setAllChats(allChats));
        };

        socket.off('set-message-count').on('set-message-count', handleMessageCount);
        return () => socket.off('set-message-count', handleMessageCount);
    }, [dispatch, socket]);

    // Unread message counter
    const getUnreadMessageCount = (userId) => {
        const chat = allChats.find(chat => chat.members.map(m => m._id).includes(userId));
        if (chat && chat.unreadMessageCount && chat.lastMessage?.sender !== currentUser._id) {
            return <div className="unread-message-counter">{chat.unreadMessageCount}</div>;
        }
        return null;
    };

    // Prepare data for rendering
    const getData = () => {
        const usersArray = Array.isArray(allUsers) ? allUsers : [];
        const chatsArray = Array.isArray(allChats) ? allChats : [];

        if (!searchKey?.trim()) return chatsArray; // show chats if search is empty

        return usersArray.filter(user =>
            user.firstname?.toLowerCase().includes(searchKey.toLowerCase()) ||
            user.lastname?.toLowerCase().includes(searchKey.toLowerCase())
        );
    };

    // Show loading if users not fetched yet
    if (!Array.isArray(allUsers) || allUsers.length === 0) {
        return <div>Loading users...</div>;
    }
    console.log("allUsers from store:", allUsers);

    return (
        <>
            {getData().map(obj => {
                const isChat = !!obj.members;
                const user = isChat ? obj.members.find(mem => mem._id !== currentUser._id) : obj;

                return (
                    <div className="user-search-filter" key={user._id} onClick={() => openChat(user._id)}>
                        <div className={IsSelectedChat(user) ? "selected-user" : "filtered-user"}>
                            <div className="filter-user-display">
                                {user.profilePic ? (
                                    <img
                                        src={user.profilePic}
                                        alt="Profile Pic"
                                        className="user-profile-image"
                                        style={onlineUser.includes(user._id) ? { border: '#82e0aa 3px solid' } : {}}
                                    />
                                ) : (
                                    <div
                                        className={IsSelectedChat(user) ? "user-selected-avatar" : "user-default-avatar"}
                                        style={onlineUser.includes(user._id) ? { border: '#82e0aa 3px solid' } : {}}
                                    >
                                        {user.firstname.charAt(0).toUpperCase() + user.lastname.charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <div className="filter-user-details">
                                    <div className="user-display-name">{formatName(user)}</div>
                                    <div className="user-display-email">{isChat ? getLastMessage(user._id) : user.email}</div>
                                </div>

                                <div>
                                    {getUnreadMessageCount(user._id)}
                                    <div className="last-message-timestamp">{isChat ? getLastMessageTimeStamp(user._id) : ""}</div>
                                </div>

                                {!isChat && (
                                    <div className="user-start-chat">
                                        <button className="user-start-chat-btn" onClick={() => startNewChat(user._id)}>
                                            Start Chat
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </>
    );
}

export default UsersList;
