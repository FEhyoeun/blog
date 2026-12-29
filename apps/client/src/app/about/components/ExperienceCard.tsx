interface ExperienceCardProps {
  role: string;
  companyName: string;
  startDate: string;
  endDate: string;
  children: React.ReactNode;
}

export default function ExperienceCard({
  role,
  companyName,
  startDate,
  endDate,
  children,
}: ExperienceCardProps) {
  return (
    <div className="record-row">
      <p className="record-date">
        {startDate} – {endDate}
      </p>
      <div>
        <h3 className="record-title">{companyName}</h3>
        <p className="text-sm text-gray-500 mb-3">{role}</p>
        {children}
      </div>
    </div>
  );
}
