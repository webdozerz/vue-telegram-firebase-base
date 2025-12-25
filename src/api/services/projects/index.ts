import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { firebaseApp } from '@/config/firebase'

import type { ICreateProject, IProject, IUpdateProject } from './types'

const db = getFirestore(firebaseApp)
const projectsCollection = collection(db, 'projects')

const Projects = {
  async getUserProjects(ownerId: string): Promise<IProject[]> {
    const q = query(projectsCollection, where('owner_id', '==', ownerId))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docSnapshot => ({
      id: docSnapshot.id,
      ...docSnapshot.data(),
      created_at: docSnapshot.data().created_at || Timestamp.now(),
    })) as IProject[]
  },

  async createProject(data: ICreateProject): Promise<IProject> {
    try {
      const docRef = await addDoc(projectsCollection, {
        ...data,
        created_at: Timestamp.now(),
        score_avg: 0,
        score_count: 0,
      })
      const docSnapshot = await getDoc(docRef)
      return {
        id: docSnapshot.id,
        ...docSnapshot.data(),
        created_at: docSnapshot.data()?.created_at || Timestamp.now(),
      } as IProject
    }
    catch (error: any) {
      console.error('Firebase createProject error:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        data,
      })
      throw error // Re-throw для обработки в mutation
    }
  },

  async updateProject(id: string, data: IUpdateProject): Promise<IProject> {
    const projectRef = doc(projectsCollection, id)
    await updateDoc(projectRef, data as any)
    const docSnapshot = await getDoc(projectRef)
    return {
      id: docSnapshot.id,
      ...docSnapshot.data(),
      created_at: docSnapshot.data()?.created_at || Timestamp.now(),
    } as IProject
  },

  async deleteProject(id: string): Promise<void> {
    const projectRef = doc(projectsCollection, id)
    await deleteDoc(projectRef)
  },
}

export default Projects
