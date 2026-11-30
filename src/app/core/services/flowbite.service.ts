// src/app/services/flowbite.service.ts
import { PLATFORM_ID, inject, Service } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Service()
export class FlowbiteService {
    // constructor(@Inject(PLATFORM_ID) private platformId: any) {}
    private readonly platformId=inject(PLATFORM_ID)

    loadFlowbite(callback: (flowbite: any) => void) {
        if (isPlatformBrowser(this.platformId)) {
            import('flowbite').then(flowbite => {
            callback(flowbite);
            });
        }
    }
}
