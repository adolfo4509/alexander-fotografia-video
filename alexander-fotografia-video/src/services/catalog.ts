import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, doc, getDoc, limit } from "firebase/firestore";
import { GalleryMedia } from "@/services/gallery";
import { Session } from "@/services/sessions";

export async function getPublicSessions() {
  const ref = collection(db, "sessions");

  // Solo sesiones marcadas como públicas
  const q = query(ref, where("public", "==", true));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Session[];
}

export async function getPublicGallery(sessionId: string): Promise<GalleryMedia[]> {
  const sessionSnapshot = await getDoc(doc(db, "sessions", sessionId));
  if (!sessionSnapshot.exists() || sessionSnapshot.data().public !== true) {
    return [];
  }

  const photosQuery = query(
    collection(db, "photos"),
    where("sessionId", "==", sessionId)
  );
  const photosSnapshot = await getDocs(photosQuery);
  return photosSnapshot.docs.map((photo) => ({
    id: photo.id,
    ...photo.data(),
  })) as GalleryMedia[];
}

export async function getPublicGalleryCover(sessionId: string): Promise<GalleryMedia | undefined> {
  const sessionSnapshot = await getDoc(doc(db, "sessions", sessionId));
  if (!sessionSnapshot.exists() || sessionSnapshot.data().public !== true) {
    return undefined;
  }

  const coverQuery = query(
    collection(db, "photos"),
    where("sessionId", "==", sessionId),
    limit(1)
  );
  const coverSnapshot = await getDocs(coverQuery);
  const cover = coverSnapshot.docs[0];
  return cover ? ({ id: cover.id, ...cover.data() } as GalleryMedia) : undefined;
}
