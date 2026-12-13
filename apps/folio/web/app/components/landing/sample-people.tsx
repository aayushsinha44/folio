import { Avatar, Card, Chip } from "@foundry/ui";

const people = [
  { name: "Asha", access: "Joined", meaning: "Can see and add expenses", tone: "brand" },
  { name: "Ravi", access: "Joined", meaning: "Can see and add expenses", tone: "brand" },
  { name: "Meera", access: "Invited", meaning: "Can join with their link", tone: "neutral" },
  { name: "Amma", access: "Tracked only", meaning: "Cannot see this book", tone: "neutral" },
] as const;

export function SamplePeople() {
  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {people.map(({ name, access, meaning, tone }) => (
          <li key={name} className="flex items-center gap-3 px-5 py-4">
            <Avatar name={name} />
            <div>
              <p className="flex items-center gap-2 font-medium">
                {name}
                <Chip tone={tone}>{access}</Chip>
              </p>
              <p className="text-xs text-muted">{meaning}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
