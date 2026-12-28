import { Sparkline } from "@/components/elegance/sparkline";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/elegance/table";

const weeks = ["Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14", "Dec 21", "Dec 28", "Jan 4"];

const courses = [
  { name: "Pottery for beginners", places: 64, trend: [22, 28, 31, 36, 44, 48, 57, 64] },
  { name: "Life drawing", places: 41, trend: [45, 44, 47, 43, 44, 39, 42, 41] },
  { name: "Bookbinding", places: 18, trend: [9, 12, null, null, 15, 14, 17, 18] },
  { name: "Screen printing", places: 27, trend: [38, 36, 35, 31, 33, 29, 26, 27] },
];

export default function SparklineDemo() {
  return (
    <div className="w-full max-w-140">
      <Table framed aria-label="Course bookings">
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead>Last 8 weeks</TableHead>
            <TableHead className="text-right">Booked</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.map((course) => (
            <TableRow key={course.name}>
              <TableCell>{course.name}</TableCell>
              <TableCell>
                <Sparkline label={`Bookings for ${course.name}`} values={course.trend} height={28} className="w-28" />
              </TableCell>
              <TableCell className="text-right">{course.places}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function ReadingValues() {
  return (
    <div className="grid w-full max-w-140 gap-6 sm:grid-cols-3">
      {(["line", "area", "bars"] as const).map((type) => (
        <Sparkline
          key={type}
          type={type}
          label="Pottery bookings by week"
          values={courses[0].trend}
          names={weeks}
          height={48}
        />
      ))}
    </div>
  );
}
