import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";

export default function NotFound() {
  return (
    <section className="bg-canvas py-28 sm:py-36">
      <Container>
        <div className="max-w-xl space-y-6">
          <Text variant="eyebrow" className="text-brand-navy">
            Error 404
          </Text>
          <Heading as="h1" size="display">
            Página no encontrada
          </Heading>
          <Text variant="lede" className="text-ink-muted">
            La ruta solicitada no existe o fue reubicada dentro del sitio de
            Coingenya.
          </Text>
          <div className="pt-2">
            <Button href="/" variant="primary" arrow>
              Volver al Inicio
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
