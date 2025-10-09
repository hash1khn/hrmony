import { Check, MessageSquare, Zap, FileText, Target, Link } from "lucide-react";

const OnboardingCard = () => {
  const tasks = [
    { icon: MessageSquare, title: "Interview", time: "Sep 16, 08:30", completed: true },
    { icon: Zap, title: "Team Meeting", time: "Sep 16, 10:30", completed: true },
    { icon: FileText, title: "Project Update", time: "Sep 16, 13:00", completed: false },
    { icon: Target, title: "Discuss Q3 Goals", time: "Sep 16, 14:45", completed: false },
    { icon: Link, title: "HR Policy Review", time: "Sep 16, 16:30", completed: false },
  ];

  return (
    <div className="bg-card rounded-3xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-medium">Onboarding</h3>
        <span className="text-4xl font-light">18%</span>
      </div>

      <div className="flex gap-2 mb-6">
        <div className="flex-1 bg-accent rounded-full h-12 flex items-center justify-center text-sm">
          30% Task
        </div>
        <div className="flex-1 bg-primary rounded-full h-12" />
        <div className="flex-1 bg-muted rounded-full h-12" />
      </div>

      <div className="bg-primary rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between text-primary-foreground mb-4">
          <span className="text-lg">Onboarding Task</span>
          <span className="text-2xl font-light">2/8</span>
        </div>

        {tasks.map((task, idx) => (
          <div key={idx} className="flex items-center gap-4 text-primary-foreground/90">
            <div className="w-10 h-10 bg-primary-foreground/10 rounded-xl flex items-center justify-center">
              <task.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="text-sm">{task.title}</div>
              <div className="text-xs text-primary-foreground/60">{task.time}</div>
            </div>
            {task.completed && (
              <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                <Check className="h-4 w-4 text-accent-foreground" />
              </div>
            )}
            {!task.completed && (
              <div className="w-6 h-6 bg-primary-foreground/20 rounded-full" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OnboardingCard;
