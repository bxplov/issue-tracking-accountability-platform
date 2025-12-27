# Issue Trackuing & Accountability Platform - IssueTrace

A full-stack web application for transparent issue reporting, real-time tracking, and role-based accountability.

---

## Overview

The Issue Accountability Platform enables users to report issues, track their resolution status, and ensures accountability through structured workflows and admin controls. It focuses on visibility, ownership, and efficient issue management.

---

## Core Features

- User authentication using Firebase Authentication  
- Issue creation with category and location  
- Real-time issue status updates  
- Role-based access control (User and Admin)  
- Admin dashboard for monitoring and managing issues  

---

## Tech Stack

**Frontend**
- Next.js
- React
- Tailwind CSS

**Backend / BaaS**
- Firebase Authentication
- Firebase Firestore
- Firestore Security Rules
- Firestore Composite Indexes

**Deployment**
- Vercel
- Firebase

---

## Security

- Firestore rules enforce role-based access  
- Users can only modify their own data  
- Admin-only permissions for issue status updates  
