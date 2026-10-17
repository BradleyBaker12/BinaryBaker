import React from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Routes, Route, Outlet } from "react-router-dom";
import "./src/index.css";
import WorkspaceFrame, { ClientWorkspaceHeader } from "./src/components/WorkspaceFrame.jsx";
import { adminNavigation, clientNavigation, clientNavigationItems } from "./src/components/workspaceNavigation.jsx";
import AdminDashboard from "./src/pages/AdminDashboard.jsx";
import AdminProjects from "./src/pages/AdminProjects.jsx";
import AdminClients from "./src/pages/AdminClients.jsx";
import AdminUsers from "./src/pages/AdminUsers.jsx";
import AdminAccess from "./src/pages/AdminAccess.jsx";
import AdminCRM from "./src/pages/AdminCRM.jsx";
import AdminQuotes from "./src/pages/AdminQuotes.jsx";
import AdminBilling from "./src/pages/AdminBilling.jsx";
import AdminPayments from "./src/pages/AdminPayments.jsx";
import AdminCMS from "./src/pages/AdminCMS.jsx";
import AdminPortfolio from "./src/pages/AdminPortfolio.jsx";
import AdminManagement from "./src/pages/AdminManagement.jsx";
import AdminResources from "./src/pages/AdminResources.jsx";
import AdminLeads from "./src/pages/AdminLeads.jsx";
import AdminBlog from "./src/pages/AdminBlog.jsx";
import ClientProjects from "./src/pages/client/ClientProjectsPage.jsx";
import ClientDocuments from "./src/pages/client/ClientDocumentsPage.jsx";
import ClientQuotes from "./src/pages/client/ClientQuotesPage.jsx";
import ClientPaymentPlans from "./src/pages/client/ClientPaymentPlansPage.jsx";
import ClientInvoices from "./src/pages/client/ClientInvoicesPage.jsx";
import ClientPayments from "./src/pages/client/ClientPaymentsPage.jsx";
import Dialog from "./src/components/Dialog.jsx";
import { inputBase, buttonPrimary, labelBase, textareaBase } from "./src/styles/uiTokens.js";

const client = { id:"sample-client", name:"Sample Client", companyName:"Sample Studio", company:"Sample Studio", email:"client@example.test", emails:["client@example.test"], status:"active", notes:"Visual review sample, not a customer record." };
const projects = [{ id:"sample-project", name:"Sample website refresh", clientId:client.id, clientIds:[client.id], service:"Business website", stage:"Build + QA", status:"In progress", dueDate:"2026-11-15", description:"A sample project for reviewing responsive layout." }];
const tasks = [{id:"sample-task",projectId:projects[0].id,title:"Review the first design",status:"Review",dueDate:"2026-11-12",description:"A sample task note."}];
const invoices=[{id:"sample-invoice",title:"Website project",invoiceNumber:"SAMPLE-001",clientId:client.id,projectId:projects[0].id,status:"sent",currency:"ZAR",totals:{totalMinor:250000,taxTotalMinor:0,subTotalMinor:250000},balanceDueMinor:150000,amountPaidMinor:100000,dueDate:"2026-11-20",issueDate:"2026-10-17",client:{name:client.companyName,email:client.email},lineItems:[]}];
const quotes=[{id:"sample-quote",quoteNumber:"SAMPLE-Q01",title:"Website scope",status:"sent",currency:"ZAR",total:2500,totalMinor:250000,totals:{totalMinor:250000},clientId:client.id,createdAt:{seconds:1792195200},items:[],lineItems:[]}];
const documents=[{id:"sample-document",name:"Project brief.pdf",type:"brief",projectId:projects[0].id,createdAt:{seconds:1792195200}}];
const paymentPlans=[{id:"sample-plan",title:"Website payment plan",name:"Website payment plan",status:"active",currency:"ZAR",totalMinor:250000,paidMinor:100000,installments:[{id:"sample-installment",title:"First milestone",label:"First milestone",amountMinor:150000,dueDate:"2026-11-20",status:"pending"}]}];
const payments=[{id:"sample-payment",title:"Initial payment",reference:"SAMPLE-P01",amountMinor:100000,currency:"ZAR",status:"paid",method:"EFT",paidAt:"2026-10-17",clientId:client.id}];
const counts={projects:1,quotes:1,paymentPlans:1,invoices:1,standalonePayments:1,documents:1};
const adminContext={orgId:null,orgRole:"admin",orgLoading:false,orgError:null,projects,clients:[client],assignments:[{id:"sample-assignment",clientId:client.id,projectId:projects[0].id,accessLevel:"Full access"}],tasks,invoices,inquiries:[],paymentPlans,members:[],payments};
const clientContext={client,clientName:client.companyName,projects,tasksByProject:{[projects[0].id]:tasks},invoices,quotes,documents,paymentPlans,payments,standalonePayments:payments,handleQuoteResponse:()=>{}};
function AdminPreview(){return <WorkspaceFrame mode="admin" navGroups={adminNavigation} userLabel="Visual sample" roleLabel="Staff preview" onSignOut={()=>{}}><Outlet context={adminContext}/></WorkspaceFrame>;}
function ClientPreview(){return <WorkspaceFrame mode="client" navGroups={clientNavigation} userLabel={client.companyName} counts={counts} onSignOut={()=>{}}><ClientWorkspaceHeader clientName={client.companyName} projects={projects} documents={documents} counts={counts} navItems={clientNavigationItems}/><Outlet context={clientContext}/></WorkspaceFrame>;}
function DialogPreview(){const [open,setOpen]=React.useState(true);return <><h1>Dialog visual sample</h1><button className={buttonPrimary} onClick={()=>setOpen(true)}>Open sample dialog</button><Dialog open={open} title="Sample client details" onClose={()=>setOpen(false)}><div className="grid gap-5"><label className={labelBase}>Name<input className={inputBase} defaultValue="Sample client"/></label><label className={labelBase}>Notes<textarea className={textareaBase} defaultValue="Sample content for visual review only."/></label><button type="button" className={buttonPrimary} onClick={()=>setOpen(false)}>Close sample</button></div></Dialog></>;}
const route=new URLSearchParams(location.search).get('page')||'/admin';
createRoot(document.getElementById('root')).render(<MemoryRouter initialEntries={[route]}><Routes><Route path="/admin" element={<AdminPreview/>}><Route index element={<AdminDashboard/>}/>{[["projects",AdminProjects],["clients",AdminClients],["team",AdminUsers],["access",AdminAccess],["crm",AdminCRM],["quotes",AdminQuotes],["billing",AdminBilling],["payments",AdminPayments],["content",AdminCMS],["portfolio",AdminPortfolio],["management",AdminManagement],["resources",AdminResources],["leads",AdminLeads],["blog",AdminBlog],["dialog",DialogPreview]].map(([path,Component])=><Route key={path} path={path} element={<Component/>}/>)}</Route><Route path="/client" element={<ClientPreview/>}>{[["projects",ClientProjects],["documents",ClientDocuments],["quotes",ClientQuotes],["payment-plans",ClientPaymentPlans],["invoices",ClientInvoices],["payments",ClientPayments]].map(([path,Component])=><Route key={path} path={path} element={<Component/>}/>)}</Route></Routes></MemoryRouter>);
