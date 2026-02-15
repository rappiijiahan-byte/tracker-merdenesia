
import { db, storage } from "../firebase";
import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    query,
    orderBy,
    where,
    getDoc,
    increment
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

export interface GalleryFolder {
    id: string;
    name: string;
    photoCount: number;
    updatedAt: any;
    createdAt: any;
}

export interface GalleryPhoto {
    id: string;
    folderId: string;
    url: string;
    size: string;
    createdAt: any;
}

const FOLDERS_COLLECTION = "gallery_folders";
const PHOTOS_COLLECTION = "gallery_photos";

// --- FOLDER OPERATIONS ---

export const getGalleryFolders = async (): Promise<GalleryFolder[]> => {
    const q = query(collection(db, FOLDERS_COLLECTION), orderBy("updatedAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as GalleryFolder));
};

export const createGalleryFolder = async (name: string) => {
    const docRef = await addDoc(collection(db, FOLDERS_COLLECTION), {
        name,
        photoCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return docRef.id;
};

export const renameGalleryFolder = async (id: string, newName: string) => {
    const folderRef = doc(db, FOLDERS_COLLECTION, id);
    await updateDoc(folderRef, {
        name: newName,
        updatedAt: serverTimestamp()
    });
};

export const deleteGalleryFolder = async (id: string) => {
    // 1. Delete associated photos from storage and database first
    const photos = await getPhotosInFolder(id);
    for (const photo of photos) {
        await deleteGalleryPhoto(id, photo.id, photo.url);
    }

    // 2. Delete the folder document
    await deleteDoc(doc(db, FOLDERS_COLLECTION, id));
};

// --- PHOTO OPERATIONS ---

export const getPhotosInFolder = async (folderId: string): Promise<GalleryPhoto[]> => {
    const q = query(
        collection(db, PHOTOS_COLLECTION),
        where("folderId", "==", folderId),
        orderBy("createdAt", "asc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as GalleryPhoto));
};

export const uploadGalleryPhoto = async (folderId: string, file: File) => {
    // 1. Upload to Firebase Storage
    const storageRef = ref(storage, `gallery/${folderId}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    // 2 & 3. Add to Firestore and Update Count in Parallel for speed
    const folderRef = doc(db, FOLDERS_COLLECTION, folderId);

    await Promise.all([
        addDoc(collection(db, PHOTOS_COLLECTION), {
            folderId,
            url: downloadURL,
            size: `${Math.round(file.size / 1024)} KB`,
            createdAt: serverTimestamp(),
        }),
        updateDoc(folderRef, {
            photoCount: increment(1),
            updatedAt: serverTimestamp()
        })
    ]);

    return downloadURL;
};

export const deleteGalleryPhoto = async (folderId: string, photoId: string, photoUrl: string) => {
    // 1. Delete from Storage
    try {
        const imageRef = ref(storage, photoUrl);
        await deleteObject(imageRef);
    } catch (e) {
        console.error("Storage delete error:", e);
    }

    // 2. Delete from Firestore
    await deleteDoc(doc(db, PHOTOS_COLLECTION, photoId));

    // 3. Update photo count in folder
    const folderRef = doc(db, FOLDERS_COLLECTION, folderId);
    await updateDoc(folderRef, {
        photoCount: increment(-1),
        updatedAt: serverTimestamp()
    });
};
