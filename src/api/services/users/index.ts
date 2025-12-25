import {
  collection,
  getDocs,
  getFirestore,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore'

import { firebaseApp } from '@/config/firebase'

import type { IUser } from './types'

const db = getFirestore(firebaseApp)
const usersCollection = collection(db, 'users')

const Users = {
  async getAllUsers(): Promise<IUser[]> {
    const q = query(usersCollection, orderBy('created_at', 'desc'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docSnapshot => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
      created_at: docSnapshot.data().created_at || Timestamp.now(),
    })) as IUser[]
  },
}

export default Users
