import CertificatePage from '../portal/CertificatePage'
import Tafsir from '../portal/Tafsir'
import TafsirAdmin from '../pages/admin/TafsirAdmin'
import SiteSetup from '../pages/admin/SiteSetup'
import InkwellDesk from '../portal/InkwellDesk'
import EmailRequests from '../pages/admin/EmailRequests'
import ResetPassword from '../portal/ResetPassword'
import LegacyShell from '../portal/LegacyShell'
// import { createBrowserRouter, Navigate } from "react-router-dom";

// // import AdminLayout from "../layouts/AdminLayout";

// // import Dashboard from "../pages/admin/dashboard/Dashboard";
// import User from "../pages/admin/users/User";

// // New imports
// import CoursesHome from '../pages/public/courses/Course/CourseHome';
// 
// 
// import QuranArabicCourse from "../pages/public/courses/Course/QuranArabicCourse";

// import Home from "../pages/public/landing/Home";


// export const router = createBrowserRouter([
//   {
//     path: "/",
//     element: <Layout />,
//     children: [
//       {
//         index: true,
//         element: <Home />,
//       },
//       {
//         path: "/courses",
//         children: [
//           {
//             index: true,
//             element: <CoursesHome />,
//           },
//                     {
//             path: "quranic-arabic",
//             element: <QuranArabicCourse />,
//           },
      
//         ]
//       },
//       {
//         path: "/events",
//         children: [
//           {
//               index: true,
//             element: <EventsPage/>,
//           },
      
//         ]
//       },
//       {
//         path: "/library",
//         children: [
//           {
//               index: true,
//             element: <LibraryPage/>,
//           },
      
//         ]
//       },

//         {
//         path: "/dashboard",
//         children: [
//           {
//               index: true,
//             element: <Home/>,
//           },
      
//         ]
//       }
//     ]
//   },
//   {
//     path: "/admin",
//     element: <AdminLayout />,
//     children: [
//       {
//         index: true,
//         element: <Dashboard />
//       },
//       {
//         path: "users",
//         element: <User />
//       }
//     ]
//   },
//   {
//     path: "*",
//     element: <Navigate to="/" replace />
//   }
// ]);

import { createBrowserRouter, Navigate } from 'react-router-dom'
import Home from '../portal/pages/Home'
import About from '../portal/pages/About'
import Programs from '../portal/pages/Programs'
import Donate from '../portal/pages/Donate'
import Instructor from '../portal/pages/Instructor'
import Team from '../portal/pages/Team'
import Events from '../portal/pages/Events'
import SpeakerInvite from '../portal/pages/SpeakerInvite'
import Account from '../portal/pages/Account'
import Contact from '../portal/pages/Contact'
import Faq from '../portal/pages/Faq'
import Layout from '../portal/Layout'
import Inkwell, { ArticlePage, SubmitArticle } from '../portal/Inkwell'
import Plans from '../portal/Plans'

import AdminLayout from '../layouts/AdminLayout'

import Dashboard from '../pages/admin/dashboard/Dashboard'
import User from '../pages/admin/users/User'
import CoursesAdmin from '../pages/admin/courses/CoursesAdmin'
import CourseBuilder from '../pages/admin/courses/CourseBuilder'
import AssessmentsAdmin from '../pages/admin/courses/AssessmentsAdmin'
import QuestionsAdmin from '../pages/admin/courses/QuestionsAdmin'
import LibraryAdmin from '../pages/admin/library/LibraryAdmin'
import LibrarySubmissionDetail from '../pages/admin/library/LibrarySubmissionDetail'
import EventsAdmin from '../pages/admin/events/EventsAdmin'
import BookingDetail from '../pages/admin/events/BookingDetail'
import SubscriptionSettings from '../pages/admin/settings/SubscriptionSettings'
import CoursesHome from '../pages/public/courses/Course/CourseHome'
import MyLearningPage from '../pages/public/MyLearning/MyLearningPage'
import TakeAssessment from '../pages/public/Assessments/TakeAssessment'
import AssessmentOverview from '../pages/public/Assessments/AssessmentOverview'
import AssessmentReview from '../pages/public/Assessments/AssessmentReview'
import QuranArabicCourse from '../pages/public/courses/Course/QuranArabicCourse'
import PaymentCallback from '../pages/subscription/PaymentCallback'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: '/events', element: <Events /> },
      { path: '/library', element: <Inkwell /> },
      { path: '/library/submit', element: <SubmitArticle /> },
      { path: '/library/:id', element: <ArticlePage /> },
      { path: '/subscribe', element: <Plans /> },
      { path: '/about', element: <About /> },
      { path: '/certificate/:number', element: <CertificatePage /> },
      { path: '/tafsir', element: <Tafsir /> },
      { path: '/inkwell', element: <InkwellDesk /> },
      { path: '/reset-password', element: <ResetPassword /> },
      { path: '/programs', element: <Programs /> },
      { path: '/essentials', element: <Navigate to='/courses' replace /> },
      { path: '/lectures', element: <Navigate to='/courses' replace /> },
      { path: '/donate', element: <Donate /> },
      { path: '/instructor', element: <Instructor /> },
      { path: '/speaker-invite', element: <SpeakerInvite /> },
      { path: '/team', element: <Team /> },
      { path: '/account', element: <Account /> },
      { path: '/recordings', element: <Navigate to='/courses' replace /> },
      { path: '/contact', element: <Contact /> },
      { path: '/faq', element: <Faq /> },
      { element: <LegacyShell />, children: [
  {
  path: '/courses',
  children: [
    { index: true, element: <CoursesHome /> },
    { path: ':id', element: <QuranArabicCourse /> },
  ],
},
      { path: '/my/learning', element: <MyLearningPage /> },
      { path: '/assessments/:id', element: <AssessmentOverview /> },
      { path: '/assessments/:id/take', element: <TakeAssessment /> },
      { path: '/assessments/attempts/:attemptId/review', element: <AssessmentReview /> },
      { path: '/payment/callback', element: <PaymentCallback /> },
      ] },
    ],
  },
  {
    path: '/login',
    element: <Navigate to='/account' replace />,
  },
  {
    path: '/register',
    element: <Navigate to='/account?mode=signup' replace />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'users', element: <User /> },
      { path: 'courses', element: <CoursesAdmin /> },
      { path: 'courses/:id/builder', element: <CourseBuilder /> },
      { path: 'courses/:id/assessments', element: <AssessmentsAdmin /> },
      { path: 'assessments/:id/questions', element: <QuestionsAdmin /> },
      { path: 'library', element: <LibraryAdmin /> },
      { path: 'library/submissions/:id', element: <LibrarySubmissionDetail /> },
      { path: 'events', element: <EventsAdmin /> },
      { path: 'events/bookings/:id', element: <BookingDetail /> },
      { path: 'settings', element: <SubscriptionSettings /> },
      { path: 'email-requests', element: <EmailRequests /> },
      { path: 'setup', element: <SiteSetup /> },
      { path: 'tafsir', element: <TafsirAdmin /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to='/' replace />,
  },
])