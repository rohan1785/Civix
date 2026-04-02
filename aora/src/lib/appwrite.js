import { Account, Avatars, Client, Databases, ID, Query, Storage } from "appwrite";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import { firebaseAuth } from "./firebase";

export const appwriteConfig = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
  userCollectionId: import.meta.env.VITE_APPWRITE_USER_COLLECTION_ID,
  videoCollectionId: import.meta.env.VITE_APPWRITE_VIDEO_COLLECTION_ID,
  storageId: import.meta.env.VITE_APPWRITE_STORAGE_ID,
  projectCollectionID: import.meta.env.VITE_APPWRITE_PROJECT_COLLECTION_ID,
};

const client = new Client();

if (!appwriteConfig.projectId) {
  throw new Error("Missing VITE_APPWRITE_PROJECT_ID environment variable");
}

client.setEndpoint(appwriteConfig.endpoint).setProject(appwriteConfig.projectId);

const account = new Account(client);
const storage = new Storage(client);
const avatars = new Avatars(client);
const databases = new Databases(client);

const LOCAL_POSTS_KEY = "civix.localPosts";
const LOCAL_PROJECTS_KEY = "civix.localProjects";
const LOCAL_HIDDEN_PROJECT_IDS_KEY = "civix.hiddenProjectIds";
const LOCAL_HIDDEN_POST_IDS_KEY = "civix.hiddenPostIds";

export function getAppwriteErrorMessage(error, action = "request") {
  const rawMessage = error?.message || "";

  if (rawMessage.includes("auth/configuration-not-found")) {
    return (
      `Cannot ${action} with Firebase Auth configuration. ` +
      `Enable Firebase Authentication (Email/Password) in Firebase Console, ` +
      `or continue using local dev fallback credentials.`
    );
  }

  if (
    rawMessage.includes("Failed to fetch") ||
    rawMessage.includes("NetworkError") ||
    rawMessage.includes("Load failed")
  ) {
    return (
      `Cannot ${action} because the browser could not reach Appwrite. ` +
      `In Appwrite Console -> Settings -> Platforms, add web origins ` +
      `http://127.0.0.1:5173 and http://localhost:5173, then retry.`
    );
  }

  if (rawMessage.includes("Project with the requested ID could not be found")) {
    return (
      "Appwrite Project ID is invalid or project is deleted. " +
      "Update VITE_APPWRITE_PROJECT_ID in .env.local with an active project ID."
    );
  }

  return rawMessage || "Unexpected Appwrite error";
}

function shouldUseFirebaseFallback(error) {
  const message = error?.message || "";

  return (
    message.includes("Failed to fetch") ||
    message.includes("NetworkError") ||
    message.includes("Load failed") ||
    message.includes("Project with the requested ID could not be found")
  );
}

function shouldUseLocalAuthFallback(error) {
  const message = error?.message || "";
  return (
    message.includes("auth/configuration-not-found") ||
    message.includes("auth/operation-not-allowed") ||
    message.includes("auth/api-key-not-valid")
  );
}

function getLocalUsers() {
  const raw = localStorage.getItem("civix.localUsers");
  return raw ? JSON.parse(raw) : [];
}

function getLocalCollection(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalCollection(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getHiddenProjectIds() {
  const raw = localStorage.getItem(LOCAL_HIDDEN_PROJECT_IDS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHiddenProjectIds(ids) {
  localStorage.setItem(LOCAL_HIDDEN_PROJECT_IDS_KEY, JSON.stringify(ids));
}

function getHiddenPostIds() {
  const raw = localStorage.getItem(LOCAL_HIDDEN_POST_IDS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHiddenPostIds(ids) {
  localStorage.setItem(LOCAL_HIDDEN_POST_IDS_KEY, JSON.stringify(ids));
}

function saveLocalUsers(users) {
  localStorage.setItem("civix.localUsers", JSON.stringify(users));
}

function toLocalUserDoc(user) {
  return {
    $id: user.id,
    accountId: user.id,
    username: user.username,
    email: user.email,
    avatar: "",
  };
}

function mapFirebaseUser(user) {
  if (!user) return null;

  return {
    $id: user.uid,
    accountId: user.uid,
    username: user.displayName || user.email?.split("@")[0] || "User",
    email: user.email || "",
    avatar: user.photoURL || "",
  };
}

function createLocalPost(form, thumbnailUrl, videoUrl) {
  return {
    $id: `local-${crypto.randomUUID()}`,
    title: form.title,
    thumbnail: thumbnailUrl,
    video: videoUrl,
    prompt: form.prompt,
    creator: {
      $id: form.userId,
      username: "Local User",
      avatar: "",
    },
    creatorId: form.userId,
    $createdAt: new Date().toISOString(),
  };
}

function createLocalProject(form, imageUrl) {
  return {
    $id: `local-${crypto.randomUUID()}`,
    Client_Name: form.clientName,
    Budget: form.budget,
    Project_Type: form.projectType,
    Start_Date: form.startDate,
    End_Date: form.endDate || null,
    Status: form.status,
    image: imageUrl,
    users: form.userId,
    $createdAt: new Date().toISOString(),
  };
}

export async function createUser(email, password, username) {
  try {
    const newAccount = await account.create(ID.unique(), email, password, username);
    const avatarUrl = avatars.getInitials(username).toString();
    await signIn(email, password);

    return databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      ID.unique(),
      {
        accountId: newAccount.$id,
        email,
        username,
        avatar: avatarUrl,
      }
    );
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      await updateProfile(credential.user, { displayName: username });
      return mapFirebaseUser(credential.user);
    } catch (firebaseError) {
      if (!shouldUseLocalAuthFallback(firebaseError)) throw firebaseError;

      const users = getLocalUsers();
      const exists = users.find((user) => user.email.toLowerCase() === email.toLowerCase());
      if (exists) throw new Error("User already exists in local auth store");

      const localUser = {
        id: crypto.randomUUID(),
        username,
        email,
        password,
      };

      users.push(localUser);
      saveLocalUsers(users);
      localStorage.setItem("civix.localAuthCurrentUser", JSON.stringify(localUser));
      return toLocalUserDoc(localUser);
    }
  }
}

export async function signIn(email, password) {
  try {
    return await account.createEmailPasswordSession(email, password);
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    try {
      const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      return mapFirebaseUser(credential.user);
    } catch (firebaseError) {
      if (!shouldUseLocalAuthFallback(firebaseError)) throw firebaseError;

      const users = getLocalUsers();
      const localUser = users.find(
        (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
      );

      if (!localUser) {
        throw new Error("Invalid local auth credentials");
      }

      localStorage.setItem("civix.localAuthCurrentUser", JSON.stringify(localUser));
      return toLocalUserDoc(localUser);
    }
  }
}

export async function getAccount() {
  return account.get();
}

export async function testAppwriteConnection() {
  try {
    await getAccount();
    return { ok: true, message: "Appwrite connection succeeded" };
  } catch (error) {
    return {
      ok: false,
      message: error?.message || "Appwrite connection failed",
      code: error?.code || null,
    };
  }
}

export async function getCurrentUser() {
  try {
    const currentAccount = await getAccount();
    const currentUser = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.userCollectionId,
      [Query.equal("accountId", currentAccount.$id)]
    );

    return currentUser.documents[0] ?? null;
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) {
      return null;
    }

    const firebaseUser = mapFirebaseUser(firebaseAuth.currentUser);
    if (firebaseUser) return firebaseUser;

    const localCurrentUser = localStorage.getItem("civix.localAuthCurrentUser");
    return localCurrentUser ? toLocalUserDoc(JSON.parse(localCurrentUser)) : null;
  }
}

export async function signOut() {
  try {
    await account.deleteSession("current");
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;
  }

  await firebaseSignOut(firebaseAuth).catch(() => null);
  localStorage.removeItem("civix.localAuthCurrentUser");
  return true;
}

export async function uploadFile(file, type) {
  if (!file) return null;

  const uploadedFile = await storage.createFile(appwriteConfig.storageId, ID.unique(), file);
  return getFilePreview(uploadedFile.$id, type);
}

export async function getFilePreview(fileId, type) {
  if (type === "video") {
    return storage.getFileView(appwriteConfig.storageId, fileId).toString();
  }

  if (type === "image") {
    return storage
      .getFilePreview(appwriteConfig.storageId, fileId, 2000, 2000, "top", 100)
      .toString();
  }

  throw new Error("Invalid file type");
}

export async function createVideoPost(form) {
  try {
    const [thumbnailUrl, videoUrl] = await Promise.all([
      uploadFile(form.thumbnail, "image"),
      uploadFile(form.video, "video"),
    ]);

    return await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId,
      ID.unique(),
      {
        title: form.title,
        thumbnail: thumbnailUrl,
        video: videoUrl,
        prompt: form.prompt,
        creator: form.userId,
      }
    );
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    const thumbnailUrl = form.thumbnail ? URL.createObjectURL(form.thumbnail) : "";
    const videoUrl = form.video ? URL.createObjectURL(form.video) : "";
    const localPosts = getLocalCollection(LOCAL_POSTS_KEY);
    const localPost = createLocalPost(form, thumbnailUrl, videoUrl);
    localPosts.unshift(localPost);
    saveLocalCollection(LOCAL_POSTS_KEY, localPosts);
    return localPost;
  }
}

export async function getAllPosts() {
  const localPosts = getLocalCollection(LOCAL_POSTS_KEY);
  const hiddenPostIds = new Set(getHiddenPostIds());

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId
    );
    const visibleRemotePosts = posts.documents.filter((post) => !hiddenPostIds.has(post.$id));
    return [...localPosts, ...visibleRemotePosts];
  } catch (error) {
    if (shouldUseFirebaseFallback(error)) return localPosts;
    throw error;
  }
}

export async function getAllProjects() {
  const localProjects = getLocalCollection(LOCAL_PROJECTS_KEY);
  const hiddenProjectIds = new Set(getHiddenProjectIds());

  try {
    const projects = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.projectCollectionID
    );
    const visibleRemoteProjects = projects.documents.filter(
      (project) => !hiddenProjectIds.has(project.$id)
    );
    return [...localProjects, ...visibleRemoteProjects];
  } catch (error) {
    if (shouldUseFirebaseFallback(error)) return localProjects;
    throw error;
  }
}

export async function getUserPosts(userId) {
  const localPosts = getLocalCollection(LOCAL_POSTS_KEY).filter(
    (post) => post.creatorId === userId
  );
  const hiddenPostIds = new Set(getHiddenPostIds());

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId,
      [Query.equal("creator", userId)]
    );

    const visibleRemotePosts = posts.documents.filter((post) => !hiddenPostIds.has(post.$id));
    return [...localPosts, ...visibleRemotePosts];
  } catch (error) {
    if (shouldUseFirebaseFallback(error)) return localPosts;
    throw error;
  }
}

export async function searchPosts(query) {
  const localPosts = getLocalCollection(LOCAL_POSTS_KEY).filter((post) =>
    String(post.title || "")
      .toLowerCase()
      .includes(String(query || "").toLowerCase())
  );
  const hiddenPostIds = new Set(getHiddenPostIds());

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId,
      [Query.search("title", query)]
    );

    const visibleRemotePosts = posts.documents.filter((post) => !hiddenPostIds.has(post.$id));
    return [...localPosts, ...visibleRemotePosts];
  } catch (error) {
    if (shouldUseFirebaseFallback(error)) return localPosts;
    throw error;
  }
}

export async function getLatestPosts() {
  const localPosts = getLocalCollection(LOCAL_POSTS_KEY);
  const hiddenPostIds = new Set(getHiddenPostIds());

  try {
    const posts = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId,
      [Query.orderDesc("$createdAt"), Query.limit(7)]
    );

    const visibleRemotePosts = posts.documents.filter((post) => !hiddenPostIds.has(post.$id));
    const merged = [...localPosts, ...visibleRemotePosts];
    return merged
      .sort((a, b) => new Date(b.$createdAt || 0).getTime() - new Date(a.$createdAt || 0).getTime())
      .slice(0, 7);
  } catch (error) {
    if (shouldUseFirebaseFallback(error)) {
      return localPosts
        .sort(
          (a, b) => new Date(b.$createdAt || 0).getTime() - new Date(a.$createdAt || 0).getTime()
        )
        .slice(0, 7);
    }

    throw error;
  }
}

export async function deleteVideoPost(postId) {
  const localPosts = getLocalCollection(LOCAL_POSTS_KEY);
  const existsLocal = localPosts.some((post) => post.$id === postId);

  if (existsLocal) {
    const updated = localPosts.filter((post) => post.$id !== postId);
    saveLocalCollection(LOCAL_POSTS_KEY, updated);
    return true;
  }

  try {
    await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.videoCollectionId,
      postId
    );
    const cleanedHiddenIds = getHiddenPostIds().filter((id) => id !== postId);
    saveHiddenPostIds(cleanedHiddenIds);
    return true;
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    const hiddenIds = getHiddenPostIds();
    if (!hiddenIds.includes(postId)) {
      hiddenIds.push(postId);
      saveHiddenPostIds(hiddenIds);
    }

    return true;
  }
}

export async function createProject(form) {
  try {
    const imageUrl = await uploadFile(form.image, "image");

    return await databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.projectCollectionID,
      ID.unique(),
      {
        Client_Name: form.clientName,
        Budget: form.budget,
        Project_Type: form.projectType,
        Start_Date: form.startDate,
        End_Date: form.endDate || null,
        Status: form.status,
        image: imageUrl,
        users: form.userId,
      }
    );
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    const imageUrl = form.image ? URL.createObjectURL(form.image) : "";
    const localProjects = getLocalCollection(LOCAL_PROJECTS_KEY);
    const localProject = createLocalProject(form, imageUrl);
    localProjects.unshift(localProject);
    saveLocalCollection(LOCAL_PROJECTS_KEY, localProjects);
    return localProject;
  }
}

export async function deleteProject(projectId) {
  const localProjects = getLocalCollection(LOCAL_PROJECTS_KEY);
  const existsLocal = localProjects.some((project) => project.$id === projectId);

  if (existsLocal) {
    const updated = localProjects.filter((project) => project.$id !== projectId);
    saveLocalCollection(LOCAL_PROJECTS_KEY, updated);
    return true;
  }

  try {
    await databases.deleteDocument(
      appwriteConfig.databaseId,
      appwriteConfig.projectCollectionID,
      projectId
    );
    const cleanedHiddenIds = getHiddenProjectIds().filter((id) => id !== projectId);
    saveHiddenProjectIds(cleanedHiddenIds);
    return true;
  } catch (error) {
    if (!shouldUseFirebaseFallback(error)) throw error;

    const hiddenIds = getHiddenProjectIds();
    if (!hiddenIds.includes(projectId)) {
      hiddenIds.push(projectId);
      saveHiddenProjectIds(hiddenIds);
    }

    return true;
  }
}
