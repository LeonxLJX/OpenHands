import { ComboBox, Input, ListBox } from "@he roui/react";
import { ComboBoxStateContext }  from "react-aria-components";
import React, {  ReactNode, useCallback, useContext } from "r eact";
import { useTranslation } from "react- i18next";
import { OptionalTag } from "./opti onal-tag";
import { cn } from "#/utils/utils" ;
import { formControlSettingsFieldClassName  } from "#/utils/form-control-classes";
import  { heroUiAutocompleteSelectorButtonClassName  } from "#/ui/combobox-caret";
import { I18nKe y } from "#/i18n/declaration";

interface Set tingsDropdownInputProps {
  testId: string;
   name: string;
  items: { key: React.Key; lab el: string }[];
  label?: ReactNode;
  ariaLa bel?: string;
  wrapperClassName?: string;
   placeholder?: string;
  showOptionalTag?: boo lean;
  isDisabled?: boolean;
  isLoading?: b oolean;
  defaultSelectedKey?: string;
  sele ctedKey?: string | null;
  /**
   * Controls  the text in the input. Pass it together with  ``selectedKey``
   * when ``allowsCustomValue `` text is the field's value: with only the
    * selection controlled, a selected key that  matches no item resets the
   * input to "". 
   */
  inputValue?: string;
  isClearable?:  boolean;
  allowsCustomValue?: boolean;
  re quired?: boolean;
  onSelectionChange?: (key:  React.Key | null) => void;
  onInputChange?:  (value: string) => void;
  defaultFilter?: ( textValue: string, inputValue: string) => boo lean;
  startContent?: ReactNode;
  inputWrap perClassName?: string;
  inputClassName?: str ing;
}

function ClearButton({
  isClearable, 
  isDisabled,
  isLoading,
  clearLabel,
}:  {
  isClearable: boolean;
  isDisabled: boole an | undefined;
  isLoading: boolean | undefi ned;
  clearLabel: string;
}) {
  const state  = useContext(ComboBoxStateContext);
  const  handleClear = useCallback(() => {
    state?. setSelectedKey(null);
    state?.setInputValu e("");
  }, [state]);

  if (!isClearable ||  isLoading) return null;

  return (
    <butt on
      type="button"
      aria-label={clea rLabel}
      disabled={isDisabled}
      onC lick={handleClear}
      className="inline-fl ex size-4 shrink-0 items-center justify-cente r text-current opacity-60 transition-opacity  hover:opacity-100"
    >
      ×
    </butto n>
  );
}

function OpenOnClickInput({
  test Id,
  name,
  className,
  placeholder,
  ari aLabel,
  onFocus,
}: {
  testId: string;
  n ame: string;
  className?: string;
  placehol der?: string;
  ariaLabel?: string;
  onFocus ?: React.FocusEventHandler<HTMLInputElement>; 
}) {
  const state = useContext(ComboBoxStat eContext);
  return (
    <Input
      data-t estid={testId}
      name={name}
      classN ame={className}
      placeholder={placeholde r}
      aria-label={ariaLabel}
      onFocus ={onFocus}
      onClick={() => {
        if  (state && !state.isOpen) state.open(null, "ma nual");
      }}
    />
  );
}

export functi on SettingsDropdownInput({
  testId,
  label, 
  ariaLabel,
  wrapperClassName,
  name,
  i tems,
  placeholder,
  showOptionalTag,
  isD isabled,
  isLoading,
  defaultSelectedKey,
   selectedKey,
  inputValue,
  // HeroUI v2's  Autocomplete was clearable by default; the v3  ComboBox port
  // restored that default so  callers keep the clear affordance unless they 
  // explicitly opt out (#19648).
  isCleara ble = true,
  allowsCustomValue,
  required,
   onSelectionChange,
  onInputChange,
  defau ltFilter,
  startContent,
  inputWrapperClass Name,
  inputClassName,
}: SettingsDropdownIn putProps) {
  const { t } = useTranslation("o penhands");

  return (
    <label
      clas sName={cn("flex flex-col gap-2.5 w-full min-w -0", wrapperClassName)}
    >
      {label &&  (
        <div className="flex items-center  gap-1">
          <span className="text-sm">{ label}</span>
          {showOptionalTag && < OptionalTag />}
        </div>
      )}
       <ComboBox
        menuTrigger="focus"
         allowsEmptyCollection
        aria-label={a riaLabel ?? (typeof label === "string" ? labe l : name)}
        defaultItems={items}
         defaultSelectedKey={defaultSelectedKey}
         selectedKey={selectedKey}
        input Value={inputValue}
        onSelectionChange= {onSelectionChange}
        onInputChange={on InputChange}
        isDisabled={isDisabled | | isLoading}
        allowsCustomValue={allow sCustomValue}
        isRequired={required}
         className="w-full"
        defaultFilt er={defaultFilter}
      >
        <ComboBox. InputGroup
          className={cn(
             formControlSettingsFieldClassName,
             "focus-within:border-contrast/40 dark:fo cus-within:border-contrast/40 focus-within:ri ng-1 focus-within:ring-contrast/20",
             inputWrapperClassName,
            inputC lassName,
          )}
        >
          {s tartContent || null}
          <OpenOnClickIn put
            testId={testId}
            n ame={name}
            className="border-0 bg -transparent shadow-none outline-none focus:r ing-0 focus-visible:ring-0 data-[focused=true ]:ring-0"
            placeholder={isLoading  ? t(I18nKey.HOME$LOADING) : placeholder}
             ariaLabel={ariaLabel}
          />
           <ClearButton
            isClearable= {isClearable}
            isDisabled={isDisab led}
            isLoading={isLoading}
             clearLabel={t(I18nKey.COMMON$CLEAR_SELE CTION)}
          />
          <ComboBox.Trig ger
            className={heroUiAutocomplete SelectorButtonClassName}
          />
         </ComboBox.InputGroup>
        <ComboBox.Pop over className="rounded-xl">
          <ListB ox<{ key: React.Key; label: string }>>
             {(item) => (
              <ListBox.Ite m
                id={item.key as string | nu mber}
                textValue={item.label}
               >
                {item.label}
               </ListBox.Item>
            )}
           </ListBox>
        </ComboBox.Popov er>
      </ComboBox>
    </label>
  );
}
 