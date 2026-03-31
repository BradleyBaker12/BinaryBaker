import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { getOrgId } from "./org.js";

export const normalizeInviteEmail = (email) => String(email || "").trim().toLowerCase();

export const claimStaffInvite = async (user) => {
  if (!user?.uid || !user.email) {
    return false;
  }

  const orgId = getOrgId();
  const memberRef = doc(db, "orgs", orgId, "members", user.uid);
  const memberSnap = await getDoc(memberRef);
  if (memberSnap.exists()) {
    return true;
  }

  const email = normalizeInviteEmail(user.email);
  const inviteRef = doc(db, "orgs", orgId, "staffInvites", email);
  const inviteSnap = await getDoc(inviteRef);
  if (!inviteSnap.exists()) {
    return false;
  }

  const invite = inviteSnap.data() || {};
  if (!["invited", "active"].includes(invite.status)) {
    return false;
  }

  await setDoc(
    memberRef,
    {
      uid: user.uid,
      email,
      displayName: user.displayName || invite.displayName || email,
      role: invite.role || "viewer",
      status: "active",
      createdAt: invite.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
      claimedAt: serverTimestamp()
    },
    { merge: true }
  );

  try {
    await updateDoc(inviteRef, {
      status: "claimed",
      claimedUid: user.uid,
      claimedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch {
    // Claiming the membership is the important step; the invite marker is best effort.
  }

  return true;
};
