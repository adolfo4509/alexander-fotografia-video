import { storage } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export const uploadMedia = async (sessionId: string, file: File) => {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `sessions/${sessionId}/${crypto.randomUUID()}-${safeName}`;
  const storageRef = ref(storage, storagePath);

  const snapshot = await uploadBytes(storageRef, file, {
    contentType: file.type,
    customMetadata: {
      sessionId,
      originalName: file.name,
      uploadedAt: new Date().toISOString(),
    },
  });

  return {
    url: await getDownloadURL(snapshot.ref),
    storagePath,
    contentType: file.type,
    name: file.name,
  };
};