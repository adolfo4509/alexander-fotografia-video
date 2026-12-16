// src/services/sessions.ts
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

export type Session = {
  id: string;
  clientName: string;
  date: string;
  public: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type SessionUpdate = Partial<
  Pick<Session, "clientName" | "date" | "public">
>;

export const createSession = async (data: {
  clientName: string;
  date: string;
  public?: boolean;
}) => {
  




  const ref = collection(db, "sessions");
 
  await addDoc(ref, {
    clientName: data.clientName,
    date: data.date,
    public: data.public ?? false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  
  
};

export const getSessions = async (): Promise<Session[]> => {
  
  const ref = collection(db, "sessions");
  const snapshot = await getDocs(ref);
 
  return snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...(docItem.data() as Omit<Session, "id">),
  }));
};

export const updateSession = async (id: string, data: SessionUpdate) => {
  const ref = doc(db, "sessions", id);
  await updateDoc(ref, {
    ...data,
    updatedAt: new Date(),
  });
};

export const deleteSession = async (id: string) => {
  const ref = doc(db, "sessions", id);
  await deleteDoc(ref);
};

