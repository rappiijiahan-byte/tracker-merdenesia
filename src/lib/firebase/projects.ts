
import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from "firebase/firestore";

// Define the Project type interface
export interface Project {
    id?: string;
    title: string;
    location: string;
    volume: string;
    duration: string;
    status: "Planning" | "In Progress" | "Completed";
    fiscalYear: string;
    executor: string;
    description: string;
    funding: {
        source: string;
        amount: number;
    }[];
    totalBudget: number;
    progress: number;
    lat: number | null;
    long: number | null;
    createdAt?: any;
    updatedAt?: any;
}

const COLLECTION_NAME = "projects";

// Fetch all projects
export const getProjects = async (): Promise<Project[]> => {
    try {
        const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Project));
    } catch (error) {
        console.error("Error getting projects: ", error);
        return [];
    }
};

// Fetch a single project by ID
export const getProject = async (id: string): Promise<Project | null> => {
    try {
        const { getDoc } = await import("firebase/firestore");
        const docRef = doc(db, COLLECTION_NAME, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Project;
        }
        return null;
    } catch (error) {
        console.error("Error getting project: ", error);
        return null;
    }
};

// Add a new project
export const addProject = async (project: Omit<Project, "id" | "createdAt">) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            ...project,
            createdAt: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding project: ", error);
        throw error;
    }
};

// Update a project
export const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
        const projectRef = doc(db, COLLECTION_NAME, id);
        await updateDoc(projectRef, updates);
    } catch (error) {
        console.error("Error updating project: ", error);
        throw error;
    }
};

// Delete a project
export const deleteProject = async (id: string) => {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
        console.error("Error deleting project: ", error);
        throw error;
    }
};

// Seed initial data (for development/demo purposes)
export const seedProjects = async (projects: Project[]) => {
    for (const project of projects) {
        await addProject(project);
    }
};
