import { Screen, Card } from "@/components/ui/screen";
import { CreateForm } from "@/components/home/create-form";

export default function Home() {
  return (
    <Screen wide>
      <Card>
        <CreateForm />
      </Card>
    </Screen>
  );
}
