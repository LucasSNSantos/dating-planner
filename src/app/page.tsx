import { Screen, Card } from "@/components/ui/screen";
import { Heart } from "@/components/ui/heart";

export default function Home() {
  return (
    <Screen>
      <Card>
        <div className="text-center">
          <Heart filled className="mx-auto mb-4 h-10 w-10 text-rose-deep" />
          <h1 className="font-serif text-4xl text-wine">Date Rate</h1>
          <p className="mt-2 text-muted">
            Um convite feito especialmente para alguém.
          </p>
        </div>
      </Card>
    </Screen>
  );
}
