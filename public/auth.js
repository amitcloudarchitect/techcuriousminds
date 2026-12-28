import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'
import {getAuth,onAuthStateChanged,GoogleAuthProvider,FacebookAuthProvider,OAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,sendEmailVerification,updateProfile,signOut} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'
const config=await fetch('/auth-config').then(r=>{if(!r.ok)throw Error('Configuration unavailable');return r.json()}).catch(()=>({}))
window.enabledProviders=config.enabledProviders||[]
let auth
if(config.apiKey&&config.authDomain&&config.projectId){
 auth=getAuth(initializeApp(config))
 onAuthStateChanged(auth,user=>window.setLearner(user?{uid:user.uid}:null))
}
else window.setLearner(null)
window.dispatchEvent(new Event('auth-config-ready'))
function ready(){if(!auth)throw Error('Sign-in is not available yet. Please return after account setup is complete.')}
async function attempt(action){
 ready()
 try{return await action()}catch(e){
 const messages={
 'auth/popup-closed-by-user':'Sign-in was cancelled. You can try again.',
 'auth/popup-blocked':'Allow pop-ups for this site, then try again.',
 'auth/account-exists-with-different-credential':'This email uses another sign-in method. Sign in using that original method.',
 'auth/invalid-credential':'Unable to sign in. Check your email and password.',
 'auth/email-already-in-use':'This email already has an account. Please sign in.',
 'auth/weak-password':'Choose a stronger password with at least eight characters.',
 'auth/too-many-requests':'Too many attempts. Please try again later.',
 'auth/operation-not-allowed':'This sign-in method is not available yet.',
 'auth/unauthorized-domain':'Sign-in is not configured for this website address yet.'}
 throw Error(messages[e.code]||'Sign-in could not be completed. Please try again.')
 }
}
window.tcmAuth={
 token:async(force=false)=>{ready();if(!auth.currentUser)throw Error('Sign in to continue.');return auth.currentUser.getIdToken(force)},
 provider:i=>attempt(()=>{const provider=[new GoogleAuthProvider(),new OAuthProvider('microsoft.com'),new FacebookAuthProvider()][i];if(i===1)provider.setCustomParameters({tenant:'common'});return signInWithPopup(auth,provider)}),
 email:(email,password,signup,fullName)=>attempt(async()=>{
 if(signup){const result=await createUserWithEmailAndPassword(auth,email,password);await Promise.all([updateProfile(result.user,{displayName:fullName}),sendEmailVerification(result.user)])}
 else await signInWithEmailAndPassword(auth,email,password)
 }),
 reset:email=>attempt(()=>sendPasswordResetEmail(auth,email)),
 logout:async()=>{await signOut(auth);location.hash='home'}
}


