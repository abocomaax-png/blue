import { db } from './firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  arrayUnion,
  Timestamp,
  addDoc,
} from 'firebase/firestore';

// ── Blue Team Lab Types ──────────────────────────────────────────────────────

export type LabType = 'evtx-analysis' | 'memory-forensics' | 'network-pcap' | 'splunk-hunt' | 'malware-analysis' | 'disk-forensics';
export type LabDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type LabCategory = 'DFIR' | 'Threat Hunting' | 'SIEM' | 'Network Forensics' | 'Memory Forensics' | 'Malware Analysis';

export interface Lab {
  id: string;
  title: string;
  description: string;
  difficulty: LabDifficulty;
  category: LabCategory;
  labType: LabType;
  track: string;
  topic: string;
  flag: string;
  points: number;
  fileUrl?: string;
  fileType?: string;
  setupInstructions?: string;
  solveCount: number;
  isLocked: boolean;
  order: number;
  createdAt: Timestamp;
  hints?: string[];
  questions?: LabQuestion[];
  tags?: string[];
  estimatedTime?: string;
  tools?: string[];
}

export interface LabQuestion {
  id: string;
  question: string;
  answer: string;
  points: number;
  hint?: string;
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  points: number;
  solvedLabs: string[];
  createdAt: Timestamp;
  avatar?: string;
  isActivated: boolean;
  rank?: string;
  streak?: number;
  lastActive?: Timestamp;
}

export interface Submission {
  id: string;
  userId: string;
  labId: string;
  submittedFlag: string;
  isCorrect: boolean;
  timestamp: Timestamp;
  pointsEarned?: number;
}

export interface WriteUp {
  id: string;
  labId: string;
  userId: string;
  userName: string;
  title: string;
  content: string;
  isOfficial: boolean;
  createdAt: Timestamp;
  likes: number;
  likedBy: string[];
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  difficulty: LabDifficulty;
  labIds: string[];
  estimatedHours: number;
  prerequisites?: string[];
  skills: string[];
  order: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
}

export interface UserProgress {
  userId: string;
  completedLabs: string[];
  completedPaths: string[];
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  lastLabCompleted?: Timestamp;
}

// ── User Functions ───────────────────────────────────────────────────────────

export async function createUserProfile(uid: string, email: string, displayName: string) {
  const userRef = doc(db, 'users', uid);
  const userData: User = {
    uid,
    email,
    displayName,
    points: 0,
    solvedLabs: [],
    createdAt: Timestamp.now(),
    isActivated: true,
    streak: 0,
    lastActive: Timestamp.now(),
  };
  await setDoc(userRef, userData);
  return userData;
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) return userSnap.data() as User;
  return null;
}

export async function getAllUsers(): Promise<User[]> {
  const usersRef = collection(db, 'users');
  const snap = await getDocs(usersRef);
  return snap.docs.map(doc => doc.data() as User);
}

export async function updateUserPoints(uid: string, points: number) {
  await updateDoc(doc(db, 'users', uid), { points });
}

export async function addSolvedLab(uid: string, labId: string) {
  await updateDoc(doc(db, 'users', uid), { 
    solvedLabs: arrayUnion(labId),
    lastActive: Timestamp.now(),
  });
}

export async function updateUserStreak(uid: string, streak: number) {
  await updateDoc(doc(db, 'users', uid), { streak, lastActive: Timestamp.now() });
}

// ── Lab Functions ────────────────────────────────────────────────────────────

export async function getAllLabs(): Promise<Lab[]> {
  const labsSnap = await getDocs(collection(db, 'labs'));
  return labsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lab));
}

export async function getLabById(labId: string): Promise<Lab | null> {
  const labSnap = await getDoc(doc(db, 'labs', labId));
  if (labSnap.exists()) return { id: labSnap.id, ...labSnap.data() } as Lab;
  return null;
}

export async function getLabsByCategory(category: string): Promise<Lab[]> {
  const q = query(collection(db, 'labs'), where('category', '==', category));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lab));
}

export async function getLabsByType(labType: LabType): Promise<Lab[]> {
  const q = query(collection(db, 'labs'), where('labType', '==', labType));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lab));
}

export async function setLabLock(labId: string, isLocked: boolean) {
  await updateDoc(doc(db, 'labs', labId), { isLocked });
}

export async function setMultipleLabsLock(labIds: string[], isLocked: boolean) {
  await Promise.all(labIds.map(id => setLabLock(id, isLocked)));
}

export async function incrementLabSolveCount(labId: string) {
  const labSnap = await getDoc(doc(db, 'labs', labId));
  if (labSnap.exists()) {
    const currentCount = labSnap.data().solveCount || 0;
    await updateDoc(doc(db, 'labs', labId), { solveCount: currentCount + 1 });
  }
}

// ── Submission Functions ─────────────────────────────────────────────────────

export async function submitFlag(
  userId: string,
  labId: string,
  submittedFlag: string,
  correctFlag: string
): Promise<boolean> {
  const isCorrect = submittedFlag.trim() === correctFlag.trim();
  await addDoc(collection(db, 'submissions'), {
    userId,
    labId,
    submittedFlag,
    isCorrect,
    timestamp: Timestamp.now(),
  });
  return isCorrect;
}

export async function submitQuestionAnswer(
  userId: string,
  labId: string,
  questionId: string,
  answer: string,
  correctAnswer: string
): Promise<boolean> {
  const isCorrect = answer.trim().toLowerCase() === correctAnswer.trim().toLowerCase();
  await addDoc(collection(db, 'questionSubmissions'), {
    userId,
    labId,
    questionId,
    answer,
    isCorrect,
    timestamp: Timestamp.now(),
  });
  return isCorrect;
}

// ── WriteUp Functions ────────────────────────────────────────────────────────

export async function getWriteUpsByLab(labId: string): Promise<WriteUp[]> {
  const q = query(
    collection(db, 'writeups'),
    where('labId', '==', labId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as WriteUp));
}

export async function getOfficialWriteUp(labId: string): Promise<WriteUp | null> {
  const q = query(
    collection(db, 'writeups'),
    where('labId', '==', labId),
    where('isOfficial', '==', true),
    limit(1)
  );
  const snap = await getDocs(q);
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() } as WriteUp;
  return null;
}

export async function createWriteUp(writeUp: Omit<WriteUp, 'id' | 'createdAt' | 'likes' | 'likedBy'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'writeups'), {
    ...writeUp,
    createdAt: Timestamp.now(),
    likes: 0,
    likedBy: [],
  });
  return docRef.id;
}

export async function toggleWriteUpLike(writeUpId: string, userId: string): Promise<void> {
  const writeUpRef = doc(db, 'writeups', writeUpId);
  const writeUpSnap = await getDoc(writeUpRef);
  if (!writeUpSnap.exists()) return;
  
  const data = writeUpSnap.data() as WriteUp;
  const likedBy = data.likedBy || [];
  const isLiked = likedBy.includes(userId);
  
  if (isLiked) {
    await updateDoc(writeUpRef, {
      likes: (data.likes || 0) - 1,
      likedBy: likedBy.filter(id => id !== userId),
    });
  } else {
    await updateDoc(writeUpRef, {
      likes: (data.likes || 0) + 1,
      likedBy: [...likedBy, userId],
    });
  }
}

// ── Learning Path Functions ──────────────────────────────────────────────────

export async function getAllLearningPaths(): Promise<LearningPath[]> {
  const snap = await getDocs(collection(db, 'learningPaths'));
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as LearningPath));
}

export async function getLearningPathById(pathId: string): Promise<LearningPath | null> {
  const snap = await getDoc(doc(db, 'learningPaths', pathId));
  if (snap.exists()) return { id: snap.id, ...snap.data() } as LearningPath;
  return null;
}

export async function getUserLearningPathProgress(userId: string, pathId: string): Promise<number> {
  const userProfile = await getUserProfile(userId);
  const path = await getLearningPathById(pathId);
  if (!userProfile || !path || path.labIds.length === 0) return 0;
  
  const completedCount = path.labIds.filter(labId => 
    userProfile.solvedLabs.includes(labId)
  ).length;
  
  return Math.round((completedCount / path.labIds.length) * 100);
}

// ── Leaderboard ──────────────────────────────────────────────────────────────

export async function getLeaderboard(limitCount: number = 50): Promise<User[]> {
  const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(doc => doc.data() as User);
}

// ── Category Functions ───────────────────────────────────────────────────────

export async function getAllCategories(): Promise<Category[]> {
  const snap = await getDocs(collection(db, 'categories'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
}

// ── Helper Functions ─────────────────────────────────────────────────────────

export function getDifficultyPoints(difficulty: LabDifficulty): number {
  switch (difficulty) {
    case 'beginner': return 100;
    case 'intermediate': return 300;
    case 'advanced': return 600;
    case 'expert': return 1000;
    default: return 100;
  }
}

export function getLabTypeLabel(type: LabType): string {
  switch (type) {
    case 'evtx-analysis': return 'EVTX Analysis';
    case 'memory-forensics': return 'Memory Forensics';
    case 'network-pcap': return 'Network PCAP';
    case 'splunk-hunt': return 'Splunk Hunt';
    case 'malware-analysis': return 'Malware Analysis';
    case 'disk-forensics': return 'Disk Forensics';
    default: return type;
  }
}

export function getRankTier(points: number): string {
  if (points >= 5000) return 'Diamond';
  if (points >= 3000) return 'Platinum';
  if (points >= 1500) return 'Gold';
  if (points >= 500) return 'Silver';
  return 'Bronze';
}
