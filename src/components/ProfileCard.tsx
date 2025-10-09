import React from 'react';
import { User, Mail, Phone, MapPin, Calendar, Award } from 'lucide-react';

const ProfileCard: React.FC = () => {
  return (
    <div className="frosted-glass rounded-3xl p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
      {/* Curvy Background Elements */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-xl"></div>
      <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-secondary/10 rounded-full blur-lg"></div>
      <div className="absolute top-1/2 -right-4 w-16 h-16 bg-accent/10 rounded-full blur-md"></div>
      
      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          {/* Profile Avatar */}
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full border-2 border-background flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>
          
          {/* Profile Info */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">Khanzai Ahmed</h3>
            <p className="text-sm text-foreground/70">HR Manager</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs text-green-600 font-medium">Online</span>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-foreground/60" />
            <span className="text-foreground/80">khanzai@hrmony.com</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Phone className="w-4 h-4 text-foreground/60" />
            <span className="text-foreground/80">+1 (555) 123-4567</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <MapPin className="w-4 h-4 text-foreground/60" />
            <span className="text-foreground/80">New York, NY</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Calendar className="w-4 h-4 text-foreground/60" />
            <span className="text-foreground/80">Joined Jan 2023</span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 pt-4 border-t border-white/20">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-2xl font-bold text-foreground">12</span>
              </div>
              <p className="text-xs text-foreground/60">Projects</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <User className="w-4 h-4 text-secondary" />
                <span className="text-2xl font-bold text-foreground">156</span>
              </div>
              <p className="text-xs text-foreground/60">Team Members</p>
            </div>
          </div>
        </div>

        {/* Curvy Decorative Elements */}
        <div className="absolute top-4 right-4 w-8 h-8 bg-primary/20 rounded-full blur-sm"></div>
        <div className="absolute bottom-4 left-4 w-6 h-6 bg-secondary/20 rounded-full blur-sm"></div>
      </div>

      {/* Curvy Border */}
      <div className="absolute inset-0 rounded-3xl border border-white/10 pointer-events-none" />
    </div>
  );
};

export default ProfileCard;