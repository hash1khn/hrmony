// "use client";

// import React from "react";
// import Link from "next/link";
// import { Linkedin, Twitter, Mail, Phone, MapPin, Heart } from "lucide-react";

// const Footer = () => {
//   const currentYear = new Date().getFullYear();

//   const footerLinks = {
//     product: [
//       { name: "Features", href: "#" },
//       { name: "Pricing", href: "#" },
//       { name: "Security", href: "#" },
//       { name: "Enterprise", href: "#" },
//     ],
//     company: [
//       { name: "About Us", href: "#" },
//       { name: "Careers", href: "#" },
//       { name: "Blog", href: "#" },
//       { name: "Press Kit", href: "#" },
//     ],
//     resources: [
//       { name: "Documentation", href: "#" },
//       { name: "Help Center", href: "#" },
//       { name: "Community", href: "#" },
//       { name: "Contact", href: "#" },
//     ],
//     legal: [
//       { name: "Privacy Policy", href: "#" },
//       { name: "Terms of Service", href: "#" },
//       { name: "Cookie Policy", href: "#" },
//       { name: "Compliance", href: "#" },
//     ],
//   };

//   return (
//     <footer className="w-full fixed bottom-0 left-0 right-0 z-40">
//       <div className="w-full">
//         {/* Main Footer Content */}
//         <div 
//           className="frosted-glass p-8 lg:p-12 relative"
//         >
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12 relative z-10">
//             {/* Brand Section */}
//             <div className="lg:col-span-2 space-y-4">
//               <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/20 rounded-full shadow-lg">
//                 <h2 className="text-2xl font-semibold text-gray-800">HRMony</h2>
//               </div>
//               <p className="text-sm text-gray-600 max-w-xs leading-relaxed">
//                 AI-Powered HR Management System for modern workforce management. 
//                 Streamline operations, enhance productivity, and empower your team.
//               </p>
              
//               {/* Social Links */}
//               <div className="flex items-center gap-3">
//                 {[
//                   { icon: Linkedin, href: "#" },
//                   { icon: Twitter, href: "#" },
//                   { icon: Mail, href: "#" }
//                 ].map((social, idx) => (
//                   <Link
//                     key={idx}
//                     href={social.href}
//                     className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 hover:bg-white/30 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-md hover:shadow-lg"
//                   >
//                     <social.icon className="h-4 w-4 text-gray-700" />
//                   </Link>
//                 ))}
//               </div>
//             </div>

//             {/* Product Links */}
//             <div>
//               <h3 className="font-semibold text-gray-800 mb-4">Product</h3>
//               <ul className="space-y-2">
//                 {footerLinks.product.map((link) => (
//                   <li key={link.name}>
//                     <Link
//                       href={link.href}
//                       className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
//                     >
//                       {link.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Company Links */}
//             <div>
//               <h3 className="font-semibold text-gray-800 mb-4">Company</h3>
//               <ul className="space-y-2">
//                 {footerLinks.company.map((link) => (
//                   <li key={link.name}>
//                     <Link
//                       href={link.href}
//                       className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
//                     >
//                       {link.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Resources Links */}
//             <div>
//               <h3 className="font-semibold text-gray-800 mb-4">Resources</h3>
//               <ul className="space-y-2">
//                 {footerLinks.resources.map((link) => (
//                   <li key={link.name}>
//                     <Link
//                       href={link.href}
//                       className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
//                     >
//                       {link.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Legal Links */}
//             <div>
//               <h3 className="font-semibold text-gray-800 mb-4">Legal</h3>
//               <ul className="space-y-2">
//                 {footerLinks.legal.map((link) => (
//                   <li key={link.name}>
//                     <Link
//                       href={link.href}
//                       className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200"
//                     >
//                       {link.name}
//                     </Link>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </div>

//           {/* Divider */}
//           <div className="my-8 h-px bg-gradient-to-r from-transparent via-gray-300/50 to-transparent relative z-10"></div>

//           {/* Bottom Bar */}
//           <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
//             {/* Contact Info */}
//             <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
//               <div className="flex items-center gap-2">
//                 <MapPin className="h-4 w-4" />
//                 <span>San Francisco, CA</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Phone className="h-4 w-4" />
//                 <span>+1 (555) 123-4567</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Mail className="h-4 w-4" />
//                 <span>hello@hrmony.com</span>
//               </div>
//             </div>

//             {/* Copyright */}
//             <div className="flex items-center gap-2 text-sm text-gray-600">
//               <span>© {currentYear} HRMony. Made with</span>
//               <Heart className="h-4 w-4 text-red-400 fill-red-400" />By Hashir & Muneeb
//               <span>All rights reserved.</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;

export default function Footer() {
  return null;
}
