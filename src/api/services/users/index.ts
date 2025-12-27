import {
  collection,
  doc,
  getDocs,
  getFirestore,
  increment,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { firebaseApp } from '@/config/firebase'

import type { IUser } from './types'

const db = getFirestore(firebaseApp)
const usersCollection = collection(db, 'users')

const Users = {
  async getAllUsers(): Promise<IUser[]> {
    const q = query(
      usersCollection,
      where('projects_count', '>', 0),
      orderBy('created_at', 'desc'),
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docSnapshot => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
      created_at: docSnapshot.data().created_at || Timestamp.now(),
    })) as IUser[]
  },

  async incrementProjectsCount(userId: string, delta: number): Promise<void> {
    const userRef = doc(usersCollection, userId)
    await updateDoc(userRef, {
      projects_count: increment(delta),
    } as any)
  },
}

export default Users
