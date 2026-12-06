import Spinner from "@/app/components/ui/adminpanel/Spinner";

export default function Loading() {
  return (
    <div className="p-6 flex justify-center items-center">
      <Spinner />
    </div>
  );
}