import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";
import { addProject, PROJECT_COLORS } from "#/lib/tracker-store.ts";
import { cn } from "#/lib/utils.ts";

type CreateProjectDialogProps = {
  trigger?: React.ReactNode;
  onCreated?: (projectId: string) => void;
};

export function CreateProjectDialog({
  trigger,
  onCreated,
}: CreateProjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [color, setColor] = useState<string>(PROJECT_COLORS[0]);
  const [customColor, setCustomColor] = useState<string>(PROJECT_COLORS[0]);

  function reset() {
    setName("");
    setClient("");
    setColor(PROJECT_COLORS[0]);
    setCustomColor(PROJECT_COLORS[0]);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Please name your project.");
      return;
    }
    const project = addProject({ name: trimmed, client, color });
    toast.success(`Project “${project.name}” created.`);
    onCreated?.(project.id);
    reset();
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="gap-2">
            <Plus className="size-4" />
            New project
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create a project</DialogTitle>
            <DialogDescription>
              Group your tracked time under a project and client.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="project-name">Project name</Label>
              <Input
                id="project-name"
                autoFocus
                placeholder="e.g. Website redesign"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-client">Client (optional)</Label>
              <Input
                id="project-client"
                placeholder="e.g. Acme Inc."
                value={client}
                onChange={(e) => setClient(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Select color ${c}`}
                    onClick={() => {
                      setColor(c);
                      setCustomColor(c);
                    }}
                    className={cn(
                      "size-7 rounded-full transition-transform",
                      color === c
                        ? "scale-110 ring-2 ring-offset-2 ring-offset-background"
                        : "hover:scale-110",
                    )}
                    style={{
                      backgroundColor: c,
                      boxShadow: color === c ? `0 0 0 2px ${c}` : undefined,
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-(--line) bg-(--chip-bg) p-3">
                <input
                  id="project-custom-color"
                  type="color"
                  value={customColor}
                  onChange={(event) => {
                    setCustomColor(event.target.value);
                    setColor(event.target.value);
                  }}
                  className="size-9 cursor-pointer rounded-md border border-(--line) bg-transparent p-0"
                  aria-label="Pick custom color"
                />
                <div className="min-w-0 flex-1">
                  <Label
                    htmlFor="project-custom-color"
                    className="text-sm font-medium"
                  >
                    Custom color
                  </Label>
                  <div className="tnum text-xs text-(--sea-ink-soft)">
                    {color.toUpperCase()}
                  </div>
                </div>
                <span
                  className="size-7 rounded-full border border-(--line)"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="gap-2">
              <Plus className="size-4" />
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
