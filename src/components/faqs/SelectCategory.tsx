import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FaqCategoryIndex } from "./types";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import CreateFaqCategory from "./CreateFaqCategory";

interface CategorySelectProps {
  trigger: React.ReactNode;
  categories: FaqCategoryIndex[];
  value: string;
  onChange: (values: string) => void;
}

const CategorySelect = ({
  trigger,
  categories,
  value,
  onChange,
}: CategorySelectProps) => {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="categories">
        <AccordionTrigger>{trigger}</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-2 p-2 space-y-2  justify-start">
            <CreateFaqCategory />

            {categories.map((item) => (
              <Button
                variant={"outline"}
                key={item.id}
                className={cn(
                  " text-gray-500 w-fit",
                  item.id == value && "bg-brand-500 text-white"
                )}
                onClick={() => onChange(item.id)}
              >
                <span>{item.name}</span>
              </Button>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default CategorySelect;
