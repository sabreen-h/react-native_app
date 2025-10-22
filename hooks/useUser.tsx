import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';


interface User {
  id: number;
  email: string;
  name: string;
  avatar?:{
    id:string;
    url:string;
    file_id:string;
  };

}


export default function useUser(){
    const [user, setUser] = useState<User>();
    // Retriving the stored user data
    const getUserData = async () => {
      try {
        const userData = await SecureStore.getItemAsync("user");
        if (userData) {
          const user = JSON.parse(userData);
          setUser(user);
          return user;
        }
      } catch (error) {
        console.error("Error retrieving user data:", error);
      }
    };

    
  // update user data (for avatar updates)
  const updateUserData = async (updatedUser: User) => {
    try {
      await SecureStore.setItemAsync("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      console.error("Error updating user data:", error);
    }
  };

  useEffect (() =>{
    getUserData();
  }, []);
  return {user , updateUserData};
}