
import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy, where } from "firebase/firestore";

export interface ProjectLog {
    id?: string;
    projectId: string;
    projectTitle: string;
    date: string;
    activity: string;
    author: string;
    status: "Pending" | "Verified";
    createdAt?: any;
    updatedAt?: any;
}

const COLLECTION_NAME = "logs";

// Fetch all logs
export const getLogs = async (): Promise<ProjectLog[]> => {
    try {
        const q = query(collection(db, COLLECTION_NAME), orderBy("date", "desc"));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as ProjectLog));
    } catch (error) {
        console.error("Error getting logs: ", error);
        return [];
    }
};

// Add a new log
export const addLog = async (log: Omit<ProjectLog, "id" | "createdAt">) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            ...log,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding log: ", error);
        throw error;
    }
};

// Update a log
export const updateLog = async (id: string, updates: Partial<ProjectLog>) => {
    try {
        const logRef = doc(db, COLLECTION_NAME, id);
        await updateDoc(logRef, {
            ...updates,
            updatedAt: serverTimestamp()
        });
    } catch (error) {
        console.error("Error updating log: ", error);
        throw error;
    }
};

// Delete a log
export const deleteLog = async (id: string) => {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
        console.error("Error deleting log: ", error);
        throw error;
    }
};
