import { db } from '../firebase'
import {
  collection, doc, getDocs, setDoc, deleteDoc, getDoc
} from 'firebase/firestore'

function setsRef(uid) {
  return collection(db, 'users', uid, 'sets')
}

export async function getSets(uid) {
  const snap = await getDocs(setsRef(uid))
  return snap.docs.map(d => d.data())
}

export async function saveSet(uid, wordSet) {
  await setDoc(doc(db, 'users', uid, 'sets', wordSet.id), wordSet)
}

export async function deleteSet(uid, id) {
  await deleteDoc(doc(db, 'users', uid, 'sets', id))
}

export async function getSet(uid, id) {
  const snap = await getDoc(doc(db, 'users', uid, 'sets', id))
  return snap.exists() ? snap.data() : null
}

export function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}
