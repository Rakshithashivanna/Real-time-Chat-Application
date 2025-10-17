// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { getLoggedUser, getAllUsers } from './../apiCalls/users';
// import { useDispatch, useSelector } from "react-redux";
// import { hideLoader, showLoader } from "../redux/loaderSlice";
// import toast from "react-hot-toast";
// import { setAllUsers, setUser, setAllChats } from "../redux/usersSlice";
// import { getAllChats } from "../apiCalls/chat";

// function ProtectedRoute({children}){
//     const { user } = useSelector(state => state.userReducer);
//     const dispatch = useDispatch();

//     const navigate = useNavigate();
 
//     const getloggedInUser = async () => {
//         let response = null;
//         try{
//             dispatch(showLoader())
//             response = await getLoggedUser();
//             dispatch(hideLoader())

//             if(response.success){
//                 dispatch(setUser(response.data));
//             }else{
//                 toast.error(response.message);
//                 window.location.href = '/login';
//             }
//         }catch(error){
//             dispatch(hideLoader())
//             navigate('/login');
//         }
//     }

//     const getAllUsersFromDb = async () => {
//         let response = null;
//         try{
//             dispatch(showLoader());
//             response = await getAllUsers();
//             dispatch(hideLoader());

//             if(response.success){
//                 dispatch(setAllUsers(response.data));
//             }else{
//                 toast.error(response.message);
//                 window.location.href = '/login';
//             }
//         }catch(error){
//             dispatch(hideLoader())
//             navigate('/login');
//         }
//     }

//     const getCurrentUserChats = async () => {
//         try{
//             const response = await getAllChats();
//             if(response.success){
//                 dispatch(setAllChats(response.data))
//             }
//         }catch(error){
//             navigate('/login');
//         }
//     }

//     useEffect(() => {
//         if(localStorage.getItem('token')){
//             getloggedInUser();
//             getAllUsersFromDb();
//             getCurrentUserChats();
//         }else{
//             navigate('/login');
//         }
//     }, []);

//     return (
//         <div>
//             { children }
//         </div>
//     );
// }

// export default ProtectedRoute;

import { useEffect ,useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getLoggedUser, getAllUsers } from './../apiCalls/users';
import { getAllChats } from "../apiCalls/chat";
import { useDispatch } from "react-redux";
import { hideLoader, showLoader } from "../redux/loaderSlice";
import { setAllUsers, setUser, setAllChats } from "../redux/usersSlice";
//import toast from "react-hot-toast";


function ProtectedRoute({ children }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    //const { user } = useSelector(state => state.userReducer); // optional, can be removed if not used

    // const fetchData = async () => {
    //     try {
    //         dispatch(showLoader());

    //         // 1️⃣ Get logged-in user
    //         const userRes = await getLoggedUser();
    //         if(userRes.success){
    //             dispatch(setUser(userRes.data));
    //         } else {
    //             toast.error(userRes.message);
    //             return navigate('/login');
    //         }

    //         // 2️⃣ Get all users
    //         const allUsersRes = await getAllUsers();
    //         if(allUsersRes.success){
    //             dispatch(setAllUsers(allUsersRes.data));
    //         } else {
    //             toast.error(allUsersRes.message);
    //             return navigate('/login');
    //         }

    //         // 3️⃣ Get all chats
    //         const chatsRes = await getAllChats();
    //         if(chatsRes.success){
    //             dispatch(setAllChats(chatsRes.data));
    //         }

    //     } catch(error) {
    //         navigate('/login');
    //     } finally {
    //         dispatch(hideLoader());
    //     }
    // }

    //import { useEffect, useCallback } from "react";

const fetchData = useCallback(async () => {
    try {
        dispatch(showLoader());

        const userRes = await getLoggedUser();
        if(userRes.success) dispatch(setUser(userRes.data));
        else return navigate('/login');

        const allUsersRes = await getAllUsers();
        if(allUsersRes.success) dispatch(setAllUsers(allUsersRes.data));
        else return navigate('/login');

        const chatsRes = await getAllChats();
        if(chatsRes.success) dispatch(setAllChats(chatsRes.data));
        

    } catch(error) {
        navigate('/login');
    } finally {
        dispatch(hideLoader());
    }
}, [dispatch, navigate]); // stable reference


    // 
        useEffect(() => {
    if(localStorage.getItem('token')){
        fetchData();
    } else {
        navigate('/login');
    }
}, [fetchData, navigate]);

    return <>{children}</>;
}

export default ProtectedRoute;
