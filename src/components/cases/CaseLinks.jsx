import React from 'react';
import RelatedLinks from '../shared/RelatedLinks';
import { productLink, serviceIds, similarCases } from '../../lib/internalLinks';
import { getCaseSolution } from '../../lib/caseStudies';

export default function CaseLinks({ study }) {
  const links = serviceIds(study).map(productLink);
  const direction = getCaseSolution(study);
  return (
    <>
      <RelatedLinks width="max-w-5xl" title={study.service ? 'Использованные решения' : 'Решения по теме'}
        links={links.length ? links : [{ href: `/${direction.slug}/`, title: direction.label }]} />
      <RelatedLinks width="max-w-5xl" title="Похожие проекты" links={similarCases(study)} />
    </>
  );
}
