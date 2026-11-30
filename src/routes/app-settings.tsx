import React from "react";
import { useTransl ation } from "react-i18next";
import { useSav eSettings } from "#/hooks/mutation/use-save-s ettings";
import { useSettings } from "#/hook s/query/use-settings";
import { AvailableLang uages } from "#/i18n";
import { DEFAULT_SETTI NGS } from "#/services/settings";
import { se tTelemetryConsent } from "#/services/telemetr y";
import { BrandButton } from "#/components /features/settings/brand-button";
import { Se ttingsSwitch } from "#/components/features/se ttings/settings-switch";
import { SettingsInp ut } from "#/components/features/settings/set tings-input";
import { I18nKey } from "#/i18n /declaration";
import { LanguageInput } from  "#/components/features/settings/app-settings/ language-input";
import { ThemeInput } from " #/components/features/settings/app-settings/t heme-input";
import { GettingStartedChecklist Switch } from "#/components/features/settings /app-settings/getting-started-checklist-switc h";
import { RecommendedAutomationsSwitch } f rom "#/components/features/settings/app-setti ngs/recommended-automations-switch";
import {  VoiceInputSettings } from "#/components/feat ures/settings/app-settings/voice-input-settin gs";
import {
  displayErrorToast,
  displayS uccessToast,
} from "#/utils/custom-toast-han dlers";
import { retrieveAxiosErrorMessage }  from "#/utils/retrieve-axios-error-message";
 import { AppSettingsInputsSkeleton } from "#/ components/features/settings/app-settings/app -settings-inputs-skeleton";
import { Settings DropdownInput } from "#/components/features/s ettings/settings-dropdown-input";
import { Na vigationLink } from "#/components/shared/navi gation-link";
import { useLlmProfiles } from  "#/hooks/query/use-llm-profiles";
import { us eFreeModels } from "#/hooks/query/use-free-mo dels";
import { useActiveBackend } from "#/co ntexts/active-backend-context";
import { form atModelNameForDisplay } from "#/utils/format- model-name";
import { getLockedCloudHost } fr om "#/api/agent-server-config";

const AUTOMA TIC_TITLE_LLM_PROFILE_KEY = "__automatic__";
 
/**
 * The form's inputs are uncontrolled an d seeded from the loaded settings, so a
 * sw itch to a backend whose settings are already  cached would keep the
 * previous backend's v alues (and Save would write them to the new b ackend).
 * Keying by the settings query's ba ckend identity remounts the form with the
 *  active backend's values and drops unsaved edi ts made on the previous one.
 */
export funct ion AppSettingsScreen() {
  const { backend,  orgId } = useActiveBackend();
  return <AppSe ttingsForm key={`${backend.id}:${orgId ?? ""} `} />;
}

function AppSettingsForm() {
  cons t { t } = useTranslation("openhands");

  con st { mutate: saveSettings, isPending } = useS aveSettings();
  const { data: settings, isLo ading } = useSettings();
  const activeBacken d = useActiveBackend();
  const isCloudBacken d = activeBackend.backend.kind === "cloud";
   const { data: llmProfiles, isLoading: areLlm ProfilesLoading } =
    useLlmProfiles();
  c onst freeModels = useFreeModels();

  const [ languageInputHasChanged, setLanguageInputHasC hanged] =
    React.useState(false);
  const  [analyticsSwitchHasChanged, setAnalyticsSwitc hHasChanged] =
    React.useState(false);
  c onst [
    soundNotificationsSwitchHasChanged ,
    setSoundNotificationsSwitchHasChanged,
   ] = React.useState(false);
  const [gitUser NameHasChanged, setGitUserNameHasChanged] =
     React.useState(false);
  const [gitUserEma ilHasChanged, setGitUserEmailHasChanged] =
     React.useState(false);
  const [titleLlmPro fileInput, setTitleLlmProfileInput] = React.u seState<
    string | null | undefined
  >(un defined);

  const storedTitleLlmProfile = Re act.useMemo(() => {
    const preference = se ttings?.title_llm_profile ?? null;
    if (!p reference || !llmProfiles) return preference; 
    return llmProfiles.profiles.some((profil e) => profile.name === preference)
      ? pr eference
      : null;
  }, [llmProfiles, set tings?.title_llm_profile]);
  const selectedT itleLlmProfile =
    titleLlmProfileInput ===  undefined
      ? storedTitleLlmProfile
       : titleLlmProfileInput;
  const titleLlmPro fileItems = React.useMemo(
    () => [
       {
        key: AUTOMATIC_TITLE_LLM_PROFILE_KE Y,
        label: t(I18nKey.SETTINGS$TITLE_GE NERATION_AUTOMATIC),
      },
      ...(llmPr ofiles?.profiles.map((profile) => ({
         key: profile.name,
        label: profile.mod el
          ? t(I18nKey.SETTINGS$TITLE_GENER ATION_PROFILE_OPTION, {
              name: p rofile.name,
              model:
                 formatModelNameForDisplay(profile.model,  freeModels) ??
                profile.model ,
            })
          : profile.name,
       })) ?? []),
    ],
    [llmProfiles?.prof iles, freeModels, t],
  );

  // @spec APS-00 1 — Clear the application draft only after  a successful save.
  const formAction = (form Data: FormData) => {
    const languageLabel  = formData.get("language-input")?.toString(); 
    const languageValue = AvailableLanguages .find(
      ({ label }) => label === languag eLabel,
    )?.value;
    const language = la nguageValue || DEFAULT_SETTINGS.language;

     const enableAnalytics = isCloudBackend
       ? true
      : formData.get("enable-analyti cs-switch")?.toString() === "on";
    const e nableSoundNotifications =
      formData.get( "enable-sound-notifications-switch")?.toStrin g() === "on";

    const gitUserName =
       formData.get("git-user-name-input")?.toString () ||
      DEFAULT_SETTINGS.git_user_name;
     const gitUserEmail =
      formData.get("g it-user-email-input")?.toString() ||
      DE FAULT_SETTINGS.git_user_email;

    saveSetti ngs(
      {
        language,
        ...(!i sCloudBackend && { user_consents_to_analytics : enableAnalytics }),
        enable_sound_no tifications: enableSoundNotifications,
         git_user_name: gitUserName,
        git_use r_email: gitUserEmail,
        title_llm_prof ile: selectedTitleLlmProfile,
      },
       {
        onSuccess: () => {
          void s etTelemetryConsent(enableAnalytics ? "granted " : "denied");
          displaySuccessToast( t(I18nKey.SETTINGS$SAVED));
          setLang uageInputHasChanged(false);
          setAnal yticsSwitchHasChanged(false);
          setSo undNotificationsSwitchHasChanged(false);
           setGitUserNameHasChanged(false);
           setGitUserEmailHasChanged(false);
           setTitleLlmProfileInput(undefined);
         },
        onError: (error) => {
           const errorMessage = retrieveAxiosErrorMessag e(error);
          displayErrorToast(errorMe ssage || t(I18nKey.ERROR$GENERIC));
        } ,
      },
    );
  };

  const checkIfLangua geInputHasChanged = (value: string) => {
     const selectedLanguage = AvailableLanguages.f ind(
      ({ label: langValue }) => langValu e === value,
    )?.label;
    const currentL anguage = AvailableLanguages.find(
      ({ v alue: langValue }) => langValue === settings? .language,
    )?.label;

    setLanguageInpu tHasChanged(selectedLanguage !== currentLangu age);
  };

  const checkIfAnalyticsSwitchHas Changed = (checked: boolean) => {
    // Trea t null as true since analytics is opt-in by d efault
    const currentAnalytics = settings? .user_consents_to_analytics ?? true;
    setA nalyticsSwitchHasChanged(checked !== currentA nalytics);
  };

  const checkIfSoundNotifica tionsSwitchHasChanged = (checked: boolean) =>  {
    const currentSoundNotifications = !!se ttings?.enable_sound_notifications;
    setSo undNotificationsSwitchHasChanged(
      check ed !== currentSoundNotifications,
    );
  }; 

  const checkIfGitUserNameHasChanged = (val ue: string) => {
    const currentValue = set tings?.git_user_name;
    setGitUserNameHasCh anged(value !== currentValue);
  };

  const  checkIfGitUserEmailHasChanged = (value: strin g) => {
    const currentValue = settings?.gi t_user_email;
    setGitUserEmailHasChanged(v alue !== currentValue);
  };

  const formIsC lean =
    !languageInputHasChanged &&
    !a nalyticsSwitchHasChanged &&
    !soundNotific ationsSwitchHasChanged &&
    selectedTitleLl mProfile === storedTitleLlmProfile &&
    !gi tUserNameHasChanged &&
    !gitUserEmailHasCh anged;

  const shouldBeLoading = !settings | | isLoading || areLlmProfilesLoading;

  retu rn (
    <form
      data-testid="app-setting s-screen"
      onSubmit={(event) => {
         event.preventDefault();
        if (!isPend ing) formAction(new FormData(event.currentTar get));
      }}
      className="flex flex-co l gap-6"
    >
      {shouldBeLoading && <App SettingsInputsSkeleton />}
      {!shouldBeLo ading && (
        <fieldset disabled={isPend ing} className="flex min-w-0 flex-col gap-6"> 
          <LanguageInput
            name="l anguage-input"
            defaultKey={settin gs.language}
            onChange={checkIfLan guageInputHasChanged}
          />

           <ThemeInput />

          <SettingsSwitch
             testId="enable-analytics-switch"
             name={isCloudBackend ? undefined :  "enable-analytics-switch"}
            defaul tIsToggled={
              isCloudBackend
                 ? true
                : (settin gs.user_consents_to_analytics ?? true)
             }
            isToggled={isCloudBackend  ? true : undefined}
            isDisabled={ isCloudBackend}
            onToggle={
               isCloudBackend ? undefined : checkIfA nalyticsSwitchHasChanged
            }
           >
            {t(I18nKey.ANALYTICS$SEND_A NONYMOUS_DATA)}
          </SettingsSwitch>

           <SettingsSwitch
            testId= "enable-sound-notifications-switch"
             name="enable-sound-notifications-switch"
             defaultIsToggled={!!settings.enabl e_sound_notifications}
            onToggle={ checkIfSoundNotificationsSwitchHasChanged}
           >
            {t(I18nKey.SETTINGS$SOU ND_NOTIFICATIONS)}
          </SettingsSwitch >

          {/* Locked-to-Cloud never shows  the checklist (OHE-3683). */}
          {getL ockedCloudHost() === null && <GettingStartedC hecklistSwitch />}
          <RecommendedAuto mationsSwitch />

          <div className="b order-t border-border pt-6 mt-2">
             <h3 className="text-lg font-medium mb-2">
               {t(I18nKey.SETTINGS$CONVERSATION_ TITLES)}
            </h3>
            <p cla ssName="mb-4 text-sm leading-5 text-tertiary- light">
              {t(I18nKey.SETTINGS$TIT LE_GENERATION_DESCRIPTION)}
            </p>
             <SettingsDropdownInput
               testId="title-llm-profile-input"
               name="title-llm-profile-input"
               label={t(I18nKey.SETTINGS$TITLE_GENERAT ION_MODEL)}
              items={titleLlmProf ileItems}
              selectedKey={
                 selectedTitleLlmProfile ?? AUTOMATIC _TITLE_LLM_PROFILE_KEY
              }
               onSelectionChange={(key) => {
                 const value = key?.toString();
                 setTitleLlmProfileInput(
                   !value || value === AUTOMATIC_TITLE_ LLM_PROFILE_KEY
                    ? null
                     : value,
                ); 
              }}
            />
             {/* Locked-to-Cloud blocks the Canvas LLM pag e (OHE-3457). */}
            {getLockedCloud Host() === null && (
              <Navigatio nLink
                to="/settings/llm"
                 className="mt-3 inline-block text -sm text-link hover:underline"
               >
                {t(I18nKey.SETTINGS$MANAGE_ LLM_PROFILES)}
              </NavigationLink >
            )}
          </div>

           <VoiceInputSettings />

          <div classN ame="border-t border-border pt-6 mt-2">
             <h3 className="text-lg font-medium mb- 2">
              {t(I18nKey.SETTINGS$GIT_SET TINGS)}
            </h3>
            <p clas sName="mb-4 text-sm leading-5 text-tertiary-l ight">
              {t(I18nKey.SETTINGS$GIT_ SETTINGS_DESCRIPTION)}
            </p>
             <div className="flex flex-col gap-6">
               <SettingsInput
                 testId="git-user-name-input"
                 name="git-user-name-input"
                ty pe="text"
                label={t(I18nKey.SE TTINGS$GIT_USERNAME)}
                default Value={settings.git_user_name || ""}
                 onChange={checkIfGitUserNameHasChange d}
                placeholder={t(I18nKey.SET TINGS$GIT_USERNAME_PLACEHOLDER)}
                 className="w-full min-w-0"
               />
              <SettingsInput
                 testId="git-user-email-input"
                 name="git-user-email-input"
                 type="email"
                label={t(I18n Key.SETTINGS$GIT_EMAIL)}
                defa ultValue={settings.git_user_email || ""}
                 onChange={checkIfGitUserEmailHasC hanged}
                placeholder={t(I18nKe y.SETTINGS$GIT_EMAIL_PLACEHOLDER)}
                 className="w-full min-w-0"
               />
            </div>
            <div clas sName="flex justify-start pt-4">
               <BrandButton
                testId="submit -button"
                variant="primary"
                 type="submit"
                i sDisabled={isPending || formIsClean}
               >
                {!isPending && t(I18n Key.SETTINGS$SAVE_CHANGES)}
                { isPending && t(I18nKey.SETTINGS$SAVING)}
               </BrandButton>
            </div>
           </div>
        </fieldset>
      )}
     </form>
  );
}

export default AppSetting sScreen;
 