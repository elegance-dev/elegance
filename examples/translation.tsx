import * as React from "react";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/elegance/card";
import { DatePicker } from "@/components/elegance/date-picker";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/elegance/field";
import { FileUpload } from "@/components/elegance/file-upload";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/elegance/item";
import { PaginationBar } from "@/components/elegance/pagination";
import { PasswordField, passwordRules } from "@/components/elegance/password-field";
import { SearchField } from "@/components/elegance/search-field";
import { ToggleGroup, ToggleGroupItem } from "@/components/elegance/toggle-group";
import { Translation, type Texts } from "@/components/elegance/translation";

/** The built-in texts of the parts below. `texts.json` holds all of them. */
const dutch: Texts = {
  "Choose a date": "Kies een datum",
  "Enter a date such as {date}": "Vul een datum in zoals {date}",
  "Previous month": "Vorige maand",
  "Next month": "Volgende maand",
  "Previous year": "Vorig jaar",
  "Next year": "Volgend jaar",
  "Earlier years": "Eerdere jaren",
  "Later years": "Latere jaren",
  "Choose a month": "Kies een maand",
  "Choose a year": "Kies een jaar",
  "{from} to {to}": "{from} tot {to}",
  today: "vandaag",
  "Show password": "Wachtwoord tonen",
  "Hide password": "Wachtwoord verbergen",
  "Caps lock is on": "Caps Lock staat aan",
  "Use {missing}.": "Gebruik {missing}.",
  "Add {missing}.": "Voeg toe: {missing}.",
  "All requirements met.": "Aan alle eisen voldaan.",
  "{count} characters": "{count} tekens",
  "{count} more character": "nog {count} teken",
  "{count} more characters": "nog {count} tekens",
  "an uppercase letter": "een hoofdletter",
  "a lowercase letter": "een kleine letter",
  "a number": "een cijfer",
  "Drop {noun} here or": "Sleep {noun} hierheen of",
  "choose them": "kies ze zelf",
  "Drop to add": "Laat los om toe te voegen",
  "Remove {name}": "{name} verwijderen",
  "{count} {noun} added": "{count} {noun} toegevoegd",
  "{name} removed": "{name} verwijderd",
  "This type of file is not accepted.": "Dit soort bestand kan hier niet.",
  "Larger than {size}.": "Groter dan {size}.",
  "More than {count} {noun}.": "Meer dan {count} {noun}.",
  file: "bestand",
  files: "bestanden",
  "up to {size} each": "elk tot {size}",
  "{count} at most": "hoogstens {count}",
  Search: "Zoeken",
  "Clear search": "Zoekopdracht wissen",
  Pages: "Pagina's",
  "Page {page}": "Pagina {page}",
  "Page {page} of {count}": "Pagina {page} van {count}",
  "Previous page": "Vorige pagina",
  "Next page": "Volgende pagina",
  "Go to page": "Ga naar pagina",
  "{first} to {last} of {total}": "{first} tot {last} van {total}",
  "No {noun}": "Geen {noun}",
  rows: "rijen",
};

const own = {
  en: { language: "Language", start: "First day at sea", password: "Password", papers: "Certificates" },
  nl: { language: "Taal", start: "Eerste dag op zee", password: "Wachtwoord", papers: "Certificaten" },
};
type Language = keyof typeof own;
const locales = { en: "en-GB", nl: "nl-NL" };
const none: Texts = {};

export default function TranslationDemo() {
  const [language, setLanguage] = React.useState<Language>("nl");
  const text = own[language];
  const locale = locales[language];
  return (
    <Translation texts={language === "nl" ? dutch : none}>
      <Card className="w-full max-w-110" lang={language}>
        <CardHeader className="items-center">
          <CardTitle>{text.language}</CardTitle>
          <CardAction>
            <ToggleGroup<Language>
              value={[language]}
              onValueChange={([next]) => next && setLanguage(next)}
              aria-label={text.language}
            >
              <ToggleGroupItem value="en" lang="en" className="px-3">
                English
              </ToggleGroupItem>
              <ToggleGroupItem value="nl" lang="nl" className="px-3">
                Nederlands
              </ToggleGroupItem>
            </ToggleGroup>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-5">
          <Field>
            <FieldLabel>{text.start}</FieldLabel>
            <DatePicker locale={locale} today={new Date(2027, 3, 12)} />
          </Field>
          <Field>
            <FieldLabel>{text.password}</FieldLabel>
            <PasswordField autoComplete="new-password" rules={passwordRules} locale={locale} defaultValue="Schipper" />
          </Field>
          <FieldSet className="gap-2">
            <FieldLegend>{text.papers}</FieldLegend>
            <FileUpload aria-label={text.papers} accept=".pdf,.jpg" maxSize={10_000_000} maxFiles={3} locale={locale} />
          </FieldSet>
        </CardContent>
      </Card>
    </Translation>
  );
}

/** Built-in texts that read better in other words here. Outside of this list they keep their translation. */
const members: Texts = { Search: "Zoek op naam of plaats", rows: "leden" };

const sailors = [
  { name: "Anneke Visser", place: "Enkhuizen" },
  { name: "Joost de Boer", place: "Harlingen" },
  { name: "Mirjam Postma", place: "Den Helder" },
  { name: "Sander Kuipers", place: "Vlissingen" },
  { name: "Femke Hoekstra", place: "Makkum" },
  { name: "Ruben Smit", place: "Hoorn" },
  { name: "Lotte Bakker", place: "Lemmer" },
  { name: "Thijs Mulder", place: "Medemblik" },
];

export function OwnWordsInOnePlace() {
  const [page, setPage] = React.useState(1);
  const [query, setQuery] = React.useState("");
  const found = sailors.filter((sailor) =>
    `${sailor.name} ${sailor.place}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Translation texts={dutch}>
      <Translation texts={members}>
        <Card className="w-full max-w-110" lang="nl">
          <CardHeader>
            <SearchField
              className="col-span-full"
              value={query}
              onValueChange={(next) => {
                setQuery(next);
                setPage(1);
              }}
            />
          </CardHeader>
          {found.length > 0 && (
            <ItemGroup variant="divided" className="border-t border-divider">
              {found.slice(page * 3 - 3, page * 3).map((sailor) => (
                <Item key={sailor.name}>
                  <ItemContent>
                    <ItemTitle>{sailor.name}</ItemTitle>
                    <ItemDescription>{sailor.place}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          )}
          <div className="border-t border-divider px-5 py-3">
            <PaginationBar page={page} total={found.length} pageSize={3} onPageChange={setPage} locale="nl-NL" />
          </div>
        </Card>
      </Translation>
    </Translation>
  );
}
