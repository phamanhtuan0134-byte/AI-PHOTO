
import React, { useRef, useCallback } from 'react';
import { Accordion } from './Accordion';
import { OptionSelector } from './OptionSelector';
import { MultiOptionSelector } from './MultiOptionSelector';
import { MaterialUploader } from './MaterialUploader';
import { ColorPicker } from './ColorPicker';
import type { CustomizationState, TransformedControlOption } from '../types';

interface AdvancedControlsProps {
  customizations: CustomizationState;
  setCustomization: (field: keyof CustomizationState, value: any) => void;
  t: (key: string) => string;
  options: TransformedControlOption[];
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });


const ControlGroup: React.FC<{
  title: string;
  controlIds: (keyof CustomizationState)[];
  customizations: CustomizationState;
  setCustomization: (field: keyof CustomizationState, value: any) => void;
  options: TransformedControlOption[];
  children?: React.ReactNode;
}> = ({ title, controlIds, customizations, setCustomization, options, children }) => {
  const controls = options.filter(c => controlIds.includes(c.id));
  if (controls.length === 0 && !children) return null;

  return (
    <Accordion title={title}>
      <div className="space-y-4">
        {controls.map(control => (
          <div key={control.id}>
            <label className="block text-sm font-semibold text-text-primary mb-2">{control.label}</label>
            {control.type === 'multiple' ? (
              <MultiOptionSelector
                options={control.options}
                selectedOptions={customizations[control.id] as string[]}
                onSelectOption={(value) => setCustomization(control.id, value)}
              />
            ) : (
              <OptionSelector
                options={control.options}
                selectedOption={customizations[control.id] as string}
                onSelectOption={(value) => setCustomization(control.id, value)}
              />
            )}
          </div>
        ))}
         {children}
      </div>
    </Accordion>
  );
};

export const AdvancedControls: React.FC<AdvancedControlsProps> = ({ customizations, setCustomization, t, options }) => {
  const sleeveLengthControl = options.find(c => c.id === 'sleeveLength');
  const garmentLengthControl = options.find(c => c.id === 'garmentLength');
  const backgroundFileInputRef = useRef<HTMLInputElement>(null);

  const handleBackgroundImageUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setCustomization('backgroundImage', base64);
      } catch (error) {
        console.error("Error converting background file to base64", error);
        setCustomization('backgroundImage', null);
      }
    }
  }, [setCustomization]);

  const handleClearBackgroundImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomization('backgroundImage', null);
    if (backgroundFileInputRef.current) {
        backgroundFileInputRef.current.value = "";
    }
  };


  return (
    <div className="space-y-4 bg-background-panel border border-border-subtle rounded-xl p-6 shadow-sm">
      <h2 className="text-2xl font-serif text-text-primary mb-4">{t('advancedCustomizations')}</h2>
      
      <Accordion title={t('materialAndStyle')}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-semibold text-text-primary mb-2">{t('replaceOutfitMaterial')}</label>
                <MaterialUploader
                    imageSrc={customizations.materialImage}
                    setImageSrc={(value) => setCustomization('materialImage', value)}
                    t={t}
                />
             </div>
             <div>
                <label className="block text-sm font-semibold text-text-primary mb-2">{t('recolorOutfit')}</label>
                <ColorPicker
                    color={customizations.changeColor}
                    setColor={(value) => setCustomization('changeColor', value)}
                    t={t}
                />
             </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sleeveLengthControl && (
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-2">{sleeveLengthControl.label}</label>
                <OptionSelector
                  options={sleeveLengthControl.options}
                  selectedOption={customizations.sleeveLength}
                  onSelectOption={(value) => setCustomization('sleeveLength', value)}
                />
              </div>
            )}
            {garmentLengthControl && (
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-2">{garmentLengthControl.label}</label>
                <OptionSelector
                  options={garmentLengthControl.options}
                  selectedOption={customizations.garmentLength}
                  onSelectOption={(value) => setCustomization('garmentLength', value)}
                />
              </div>
            )}
          </div>
        </div>
      </Accordion>

      <ControlGroup
        title={t('imageComposition')}
        controlIds={['imageType', 'cameraAngle', 'aspectRatio', 'gazeDirection', 'specialEffects']}
        customizations={customizations}
        setCustomization={setCustomization}
        options={options}
      />
      <ControlGroup
        title={t('imageQualityDetails')}
        controlIds={['imageQuality']}
        customizations={customizations}
        setCustomization={setCustomization}
        options={options}
      />
      <ControlGroup
        title={t('modelPoseEmotion')}
        controlIds={['pose', 'handPose', 'handsHoldingObject', 'emotion']}
        customizations={customizations}
        setCustomization={setCustomization}
        options={options}
      />
      <Accordion title={t('sceneEnvironment')}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">{t('uploadBackground')}</label>
            <input
                type="file"
                accept="image/*"
                ref={backgroundFileInputRef}
                onChange={handleBackgroundImageUpload}
                className="hidden"
            />
            {customizations.backgroundImage ? (
                <div className="relative w-full h-24 group border border-border-subtle rounded-lg">
                    <img src={customizations.backgroundImage} alt="Background" className="w-full h-full object-cover rounded-lg" />
                    <button
                        onClick={handleClearBackgroundImage}
                        className="absolute -top-1 -right-1 bg-danger hover:bg-danger-hover text-white p-1 rounded-full transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                        aria-label={t('clearBackground')}
                        title={t('clearBackground')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            ) : (
                <div 
                    onClick={() => backgroundFileInputRef.current?.click()} 
                    className="w-full h-24 text-center text-text-secondary cursor-pointer p-4 rounded-lg border-2 border-dashed border-border-subtle hover:border-accent hover:bg-background-soft transition-colors flex flex-col justify-center items-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="mt-1 text-xs">{t('uploadBackground')}</p>
                </div>
            )}
          </div>
          {options
            .filter(c => ['background', 'weather', 'timing', 'lighting', 'lightingBalance'].includes(c.id))
            .map(control => (
              <div key={control.id}>
                <label className="block text-sm font-semibold text-text-primary mb-2">{control.label}</label>
                {control.type === 'multiple' ? (
                  <MultiOptionSelector
                    options={control.options}
                    selectedOptions={customizations[control.id] as string[]}
                    onSelectOption={(value) => setCustomization(control.id, value)}
                  />
                ) : (
                  <OptionSelector
                    options={control.options}
                    selectedOption={customizations[control.id] as string}
                    onSelectOption={(value) => setCustomization(control.id, value)}
                  />
                )}
              </div>
            ))
          }
        </div>
      </Accordion>
      <ControlGroup
        title={t('appearanceStyling')}
        controlIds={['makeUpModel', 'hairColor', 'hairStyle']}
        customizations={customizations}
        setCustomization={setCustomization}
        options={options}
      />
       <ControlGroup
        title={t('accessoriesGarments')}
        controlIds={['neckAccessories', 'handAccessories', 'footAccessories', 'hairAccessories', 'earAccessories', 'decorAccessories']}
        customizations={customizations}
        setCustomization={setCustomization}
        options={options}
      />

      <div>
        <label htmlFor="prompt" className="block text-sm font-semibold text-text-primary mb-2">{t('prompt')}</label>
        <textarea
          id="prompt"
          rows={3}
          className="w-full bg-background-input border border-border-subtle rounded-lg p-2 text-sm text-text-primary focus:ring-accent focus:border-accent"
          placeholder={t('promptPlaceholder')}
          value={customizations.prompt}
          onChange={(e) => setCustomization('prompt', e.target.value)}
        />
      </div>
    </div>
  );
};