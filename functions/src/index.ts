import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { auth } from "firebase-functions/v1";
import { HttpsError, onCall } from "firebase-functions/v2/https";
initializeApp(); const db=getFirestore();

async function role(uid:string){const snap=await db.doc(`users/${uid}`).get();return snap.data()?.role as string}
async function requireAdmin(uid?:string){if(!uid)throw new HttpsError("unauthenticated","Sign in required.");if(!["ADMIN","SUPER_ADMIN"].includes(await role(uid)))throw new HttpsError("permission-denied","Admin access required.");}
async function log(adminId:string,action:string,targetType:string,targetId:string,details:unknown={}){await db.collection("admin_logs").add({adminId,action,targetType,targetId,details,createdAt:FieldValue.serverTimestamp()})}

export const onUserCreate=auth.user().onCreate(async user=>{
 const ref=db.doc(`users/${user.uid}`),now=FieldValue.serverTimestamp(),existing=await ref.get();
 if(!existing.exists)await ref.set({uid:user.uid,email:user.email??"",username:`operator_${user.uid.slice(0,8)}`,fullName:user.displayName??"New Operator",avatarUrl:user.photoURL??"",role:"STUDENT",status:"ACTIVE",xp:0,level:0,rank:0,correctionPoints:0,bio:"",country:"",createdAt:now,updatedAt:now,lastSeen:now});
 await db.collection("notifications").add({userId:user.uid,title:"Welcome to NEON SHELL",message:"Your academy profile is online. Begin with your first unlocked mission.",type:"INFO",isRead:false,createdAt:now});
 const projects=await db.collection("projects").where("isActive","==",true).where("requiredLevel","==",0).get();const batch=db.batch();
 projects.forEach(p=>batch.set(db.doc(`user_project_progress/${user.uid}_${p.id}`),{userId:user.uid,projectId:p.id,status:"UNLOCKED",bestScore:0,attemptsCount:0,unlockedAt:now,createdAt:now,updatedAt:now},{merge:true}));await batch.commit();
});

export const createSubmission=onCall(async request=>{
 if(!request.auth?.uid)throw new HttpsError("unauthenticated","Sign in required.");
 const {projectId,submissionType,githubRepoUrl="",externalLink="",notes=""}=request.data as {projectId:string;submissionType:string;githubRepoUrl?:string;externalLink?:string;notes?:string};
 if(!projectId||!["GITHUB","EXTERNAL_LINK","WORKSPACE"].includes(submissionType))throw new HttpsError("invalid-argument","Invalid submission.");
 const userRef=db.doc(`users/${request.auth.uid}`),projectRef=db.doc(`projects/${projectId}`),progressRef=db.doc(`user_project_progress/${request.auth.uid}_${projectId}`);
 const [userSnap,projectSnap,attempts]=await Promise.all([userRef.get(),projectRef.get(),db.collection("submissions").where("userId","==",request.auth.uid).where("projectId","==",projectId).get()]);
 if(!userSnap.exists||userSnap.data()?.status!=="ACTIVE")throw new HttpsError("permission-denied","An active profile is required.");
 if(!projectSnap.exists||!projectSnap.data()?.isActive)throw new HttpsError("not-found","Project not found.");
 if((userSnap.data()?.level??0)<(projectSnap.data()?.requiredLevel??0))throw new HttpsError("permission-denied","Project is locked.");
 const submissionRef=db.collection("submissions").doc(),now=FieldValue.serverTimestamp(),batch=db.batch();
 batch.set(submissionRef,{userId:request.auth.uid,projectId,submissionType,githubRepoUrl,externalLink,notes,status:"PENDING",finalScore:null,attemptNumber:attempts.size+1,isPublic:false,submittedAt:now,reviewedAt:null,createdAt:now,updatedAt:now});
 batch.set(progressRef,{userId:request.auth.uid,projectId,status:"SUBMITTED",lastSubmissionId:submissionRef.id,attemptsCount:FieldValue.increment(1),createdAt:now,updatedAt:now},{merge:true});
 await batch.commit();return{id:submissionRef.id};
});

export const reviewSubmission=onCall(async request=>{
 await requireAdmin(request.auth?.uid);const {submissionId,score,comment,decision}=request.data as {submissionId:string;score:number;comment:string;decision:string};
 if(!submissionId||!["PASS","FAIL","NEEDS_CHANGES"].includes(decision)||score<0||score>100)throw new HttpsError("invalid-argument","Invalid review.");
 const subRef=db.doc(`submissions/${submissionId}`);
 await db.runTransaction(async tx=>{const subSnap=await tx.get(subRef);if(!subSnap.exists)throw new HttpsError("not-found","Submission not found.");const sub=subSnap.data()!,projectRef=db.doc(`projects/${sub.projectId}`),userRef=db.doc(`users/${sub.userId}`),progressRef=db.doc(`user_project_progress/${sub.userId}_${sub.projectId}`);const [projectSnap,userSnap,progressSnap,rules]=await Promise.all([tx.get(projectRef),tx.get(userRef),tx.get(progressRef),tx.get(db.collection("level_rules").orderBy("requiredXp"))]);const project=projectSnap.data()!,user=userSnap.data()!;const now=FieldValue.serverTimestamp(),status=decision==="PASS"?"PASSED":decision==="FAIL"?"FAILED":"NEEDS_CHANGES",progressStatus=decision==="PASS"?"PASSED":"FAILED";
  tx.update(subRef,{status,finalScore:score,reviewedAt:now,updatedAt:now});tx.set(progressRef,{userId:sub.userId,projectId:sub.projectId,status:progressStatus,bestScore:Math.max(score,progressSnap.data()?.bestScore??0),completedAt:decision==="PASS"?now:null,updatedAt:now},{merge:true});
  const review=db.collection("submission_reviews").doc();tx.set(review,{submissionId,reviewerId:request.auth!.uid,adminId:request.auth!.uid,reviewType:"ADMIN_OVERRIDE",decision,score,comment,createdAt:now});
  if(decision==="PASS"&&!sub.xpAwarded){const newXp=(user.xp??0)+(project.xpReward??0);let newLevel=0;rules.forEach(r=>{if(newXp>=r.data().requiredXp)newLevel=r.data().level});tx.update(userRef,{xp:newXp,level:newLevel,updatedAt:now});tx.update(subRef,{xpAwarded:true});tx.set(db.collection("xp_transactions").doc(),{userId:sub.userId,amount:project.xpReward,reason:`Passed ${project.title}`,sourceType:"SUBMISSION",sourceId:submissionId,createdBy:request.auth!.uid,createdAt:now});if(newLevel>(user.level??0))tx.set(db.collection("notifications").doc(),{userId:sub.userId,title:`Level ${newLevel} reached`,message:"New missions are now available.",type:"LEVEL_UP",isRead:false,createdAt:now});}
  tx.set(db.collection("notifications").doc(),{userId:sub.userId,title:decision==="PASS"?"Mission passed":decision==="FAIL"?"Mission failed":"Changes requested",message:comment||`Your submission received a score of ${score}.`,type:decision==="PASS"?"PASS":decision==="FAIL"?"FAIL":"WARNING",isRead:false,createdAt:now});
 });await unlockProjects((await subRef.get()).data()!.userId);await updateLeaderboard();await log(request.auth!.uid,`SUBMISSION_${decision}`,"submission",submissionId,{score});return {ok:true};
});

async function unlockProjects(uid:string){const user=(await db.doc(`users/${uid}`).get()).data()!,projects=await db.collection("projects").where("isActive","==",true).where("requiredLevel","<=",user.level).get(),batch=db.batch();for(const p of projects.docs){const ref=db.doc(`user_project_progress/${uid}_${p.id}`),current=await ref.get();if(!current.exists||current.data()?.status==="LOCKED")batch.set(ref,{userId:uid,projectId:p.id,status:"UNLOCKED",bestScore:0,attemptsCount:0,unlockedAt:FieldValue.serverTimestamp(),createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()},{merge:true})}await batch.commit()}
async function updateLeaderboard(){const users=await db.collection("users").where("status","==","ACTIVE").orderBy("xp","desc").get(),batch=db.batch();users.docs.forEach((u,i)=>batch.update(u.ref,{rank:i+1}));await batch.commit()}
export const refreshLeaderboard=onCall(async request=>{await requireAdmin(request.auth?.uid);await updateLeaderboard();return{ok:true}});

export const createProject=onCall(async request=>{await requireAdmin(request.auth?.uid);const {skills=[],...data}=request.data;const ref=db.collection("projects").doc(),now=FieldValue.serverTimestamp(),batch=db.batch();batch.set(ref,{...data,createdBy:request.auth!.uid,createdAt:now,updatedAt:now});skills.forEach((skillName:string)=>batch.set(ref.collection("skills").doc(),{skillName}));await batch.commit();await log(request.auth!.uid,"PROJECT_CREATE","project",ref.id);return{id:ref.id}});
export const updateProject=onCall(async request=>{await requireAdmin(request.auth?.uid);const {projectId,skills,...data}=request.data;if(!projectId)throw new HttpsError("invalid-argument","Project ID required.");await db.doc(`projects/${projectId}`).update({...data,updatedAt:FieldValue.serverTimestamp()});await log(request.auth!.uid,"PROJECT_UPDATE","project",projectId);return{ok:true}});
export const disableProject=onCall(async request=>{await requireAdmin(request.auth?.uid);await db.doc(`projects/${request.data.projectId}`).update({isActive:false,updatedAt:FieldValue.serverTimestamp()});await log(request.auth!.uid,"PROJECT_DISABLE","project",request.data.projectId);return{ok:true}});
