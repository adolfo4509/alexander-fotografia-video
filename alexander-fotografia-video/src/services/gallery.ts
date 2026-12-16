import { db } from "@/lib/firebase";
import { storage } from "@/lib/firebase";
import { collection, addDoc, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";

export type GalleryMedia = {
  id: string;
  sessionId: string;
  url: string;
  storagePath?: string;
  contentType?: string;
  name?: string;
  createdAt: string;
};

export async function savePhotoUrl(
  sessionId: string,
  media: Omit<GalleryMedia, "id" | "sessionId" | "createdAt">
) {
  await addDoc(collection(db, `photos`), {
    sessionId,
    ...media,
    createdAt: new Date().toISOString(),
  });
}

export async function getPhotos(sessionId: string): Promise<GalleryMedia[]> {
  const snapshot = await getDocs(
    query(collection(db, "photos"), where("sessionId", "==", sessionId))
  );
  return snapshot.docs.map((photo) => ({
    id: photo.id,
    ...photo.data(),
  })) as GalleryMedia[];
}

export async function deletePhoto(photo: GalleryMedia) {
  if (photo.storagePath) {
    await deleteObject(ref(storage, photo.storagePath));
  } else if (photo.url) {
    await deleteObject(ref(storage, photo.url));
  }
  await deleteDoc(doc(db, "photos", photo.id));
}
